import { useState, useEffect } from 'react';
import { realtimeSocket } from '../services/realtimeSocket';

export function useRealtimeFleet() {
  const [snapshot, setSnapshot] = useState(() => realtimeSocket.getSnapshot());
  const [lastEvent, setLastEvent] = useState(null);

  useEffect(() => {
    const unsubscribe = realtimeSocket.subscribe((event, nextSnapshot) => {
      setLastEvent(event);
      setSnapshot(nextSnapshot);
    });
    return unsubscribe;
  }, []);

  return {
    connected: snapshot.connected,
    availabilityMap: snapshot.availability,
    liveEvents: snapshot.events,
    lastEvent
  };
}

export default useRealtimeFleet;
