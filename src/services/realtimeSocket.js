import { BIKES_DATA } from '../data/rydoData';

const WS_URL = import.meta.env.VITE_WS_URL || '';

const PICKUP_STAGES = [
  { step: 0, label: 'Reservation Confirmed', detail: 'Slot locked at Rydo Hub' },
  { step: 1, label: 'Pre-Ride Sanitization', detail: '21-point safety & helmet check' },
  { step: 2, label: 'Ready at Hub Bay', detail: 'Digital key PIN generated' },
  { step: 3, label: 'Rider En Route / Pickup', detail: 'GPS beacon active at pickup gate' },
  { step: 4, label: 'Active Ride', detail: 'Telemetry & 24/7 SOS armed' }
];

function buildInitialAvailability() {
  const map = {};
  BIKES_DATA.forEach((bike, index) => {
    const baseUnits = 3 + ((index * 2) % 5);
    map[bike.id] = {
      availableUnits: baseUnits,
      totalUnits: baseUnits + 2,
      activeViewers: 2 + (index % 6),
      surge: index % 4 === 0,
      lastEvent: 'Hub telemetry synced'
    };
  });
  return map;
}

class RydoRealtimeSocket {
  constructor() {
    this.listeners = new Set();
    this.availability = buildInitialAvailability();
    this.events = [];
    this.channel = typeof BroadcastChannel !== 'undefined'
      ? new BroadcastChannel('rydo_realtime_ws')
      : null;
    this.ws = null;
    this.connected = false;
    this.timer = null;

    if (this.channel) {
      this.channel.onmessage = msg => {
        if (msg?.data?.type) {
          this.handleIncomingMessage(msg.data, false);
        }
      };
    }

    this.connect();
  }

  connect() {
    // Only open a native WebSocket if an explicit WS URL different from unconfigured default or reachable
    if (WS_URL && typeof WebSocket !== 'undefined' && WS_URL.startsWith('ws') && window.location.hostname !== 'localhost') {
      try {
        this.ws = new WebSocket(WS_URL);
        this.ws.onopen = () => {
          this.connected = true;
          this.notify({ type: 'CONNECTION', status: 'connected', mode: 'websocket' });
        };
        this.ws.onmessage = event => {
          try {
            const payload = JSON.parse(event.data);
            this.handleIncomingMessage(payload, false);
          } catch {
            // Ignore malformed socket frames
          }
        };
        this.ws.onerror = () => {
          this.connected = true;
        };
      } catch {
        this.connected = true;
      }
    } else {
      this.connected = true;
    }

    if (!this.timer && typeof window !== 'undefined') {
      this.timer = window.setInterval(() => {
        this.emitSimulatedPulse();
      }, 6500);
    }
  }

  emitSimulatedPulse() {
    const ids = Object.keys(this.availability);
    if (!ids.length) return;
    const randomId = ids[Math.floor(Math.random() * ids.length)];
    const current = this.availability[randomId];
    if (!current) return;

    const delta = Math.random() > 0.52 ? 1 : -1;
    const nextUnits = Math.max(1, Math.min(current.totalUnits, current.availableUnits + delta));
    const nextViewers = Math.max(1, Math.min(14, current.activeViewers + (Math.random() > 0.5 ? 1 : -1)));

    this.availability[randomId] = {
      ...current,
      availableUnits: nextUnits,
      activeViewers: nextViewers,
      lastEvent: delta < 0 ? 'Unit reserved live' : 'Unit returned & sanitized'
    };

    this.notify({
      type: 'AVAILABILITY_UPDATE',
      bikeId: randomId,
      availability: this.availability[randomId],
      timestamp: new Date().toISOString()
    });
  }

  handleIncomingMessage(payload, broadcast = true) {
    if (payload.type === 'RESERVATION_CREATED' && payload.bikeId) {
      const current = this.availability[payload.bikeId] || {
        availableUnits: 4,
        totalUnits: 6,
        activeViewers: 3,
        surge: false
      };
      this.availability[payload.bikeId] = {
        ...current,
        availableUnits: Math.max(0, current.availableUnits - 1),
        lastEvent: `Instant booking ${payload.bookingId || ''} locked`
      };
    } else if (payload.type === 'RESERVATION_CANCELLED' && payload.bikeId) {
      const current = this.availability[payload.bikeId];
      if (current) {
        this.availability[payload.bikeId] = {
          ...current,
          availableUnits: Math.min(current.totalUnits, current.availableUnits + 1),
          lastEvent: 'Booking released back to hub'
        };
      }
    }

    this.events = [{ ...payload, timestamp: payload.timestamp || new Date().toISOString() }, ...this.events].slice(0, 20);

    if (broadcast && this.channel) {
      try {
        this.channel.postMessage(payload);
      } catch {
        // Ignore broadcast channel errors
      }
    }

    this.notify(payload);
  }

  emitReservation(booking) {
    this.handleIncomingMessage({
      type: 'RESERVATION_CREATED',
      bikeId: booking.bikeId,
      bikeName: booking.bikeName,
      city: booking.city,
      bookingId: booking.id,
      userName: booking.userName,
      timestamp: new Date().toISOString()
    });
  }

  emitCancellation(booking) {
    if (!booking) return;
    this.handleIncomingMessage({
      type: 'RESERVATION_CANCELLED',
      bikeId: booking.bikeId,
      bookingId: booking.id,
      timestamp: new Date().toISOString()
    });
  }

  getSnapshot() {
    return {
      connected: this.connected,
      availability: { ...this.availability },
      events: [...this.events]
    };
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  notify(payload) {
    this.listeners.forEach(listener => listener(payload, this.getSnapshot()));
  }
}

export const realtimeSocket = new RydoRealtimeSocket();
export { PICKUP_STAGES };
