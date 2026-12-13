import axios from 'axios';
import { BIKES_DATA } from '../data/rydoData';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 1200,
  headers: {
    'Content-Type': 'application/json'
  }
});

apiClient.interceptors.request.use(config => {
  try {
    const rawUser = localStorage.getItem('rydo_user');
    if (rawUser) {
      const user = JSON.parse(rawUser);
      if (user?.token) {
        config.headers.Authorization = `Bearer ${user.token}`;
      }
    }
  } catch {
    // No auth header attached
  }
  return config;
});

function readLocalBikes() {
  try {
    const stored = localStorage.getItem('rydo_bikes');
    const parsed = stored ? JSON.parse(stored) : null;
    return Array.isArray(parsed) && parsed.length ? parsed : BIKES_DATA;
  } catch {
    return BIKES_DATA;
  }
}

export async function fetchBikes(filters = {}) {
  try {
    const response = await apiClient.get('/bikes', { params: filters });
    if (Array.isArray(response.data)) {
      return { data: response.data, source: 'api' };
    }
  } catch {
    // Graceful local fallback when no backend server is listening on VITE_API_URL
  }

  let bikes = readLocalBikes();
  if (filters.type && filters.type !== 'all') {
    bikes = bikes.filter(b => b.category === filters.type);
  }
  if (filters.location) {
    bikes = bikes.filter(b => b.cities.includes(filters.location));
  }
  if (filters.maxPrice) {
    bikes = bikes.filter(b => b.price <= Number(filters.maxPrice));
  }
  if (filters.search) {
    const q = filters.search.toLowerCase();
    bikes = bikes.filter(
      b =>
        b.name.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q) ||
        (b.tag || '').toLowerCase().includes(q)
    );
  }
  return { data: bikes, source: 'local' };
}

export async function fetchBikeById(id) {
  try {
    const response = await apiClient.get(`/bikes/${id}`);
    if (response.data && response.data.id) {
      return { data: response.data, source: 'api' };
    }
  } catch {
    // Graceful local fallback
  }

  const bike = readLocalBikes().find(b => b.id === id) || null;
  return { data: bike, source: 'local' };
}

export async function postBooking(bookingPayload) {
  try {
    const response = await apiClient.post('/bookings', bookingPayload);
    return { data: response.data, source: 'api' };
  } catch {
    return {
      data: {
        ...bookingPayload,
        syncedVia: 'local-cache'
      },
      source: 'local'
    };
  }
}

export async function processStripePayment(paymentPayload) {
  try {
    const response = await apiClient.post('/payments/create-intent', paymentPayload);
    return response.data;
  } catch {
    // Client-side Stripe PaymentIntent simulation when backend is offline
    const randomHex = Math.random().toString(16).slice(2, 10);
    return {
      id: `pi_rydo_${Date.now().toString(36)}_${randomHex}`,
      status: 'succeeded',
      amount: paymentPayload.amount,
      currency: 'INR',
      method: paymentPayload.method,
      last4: paymentPayload.last4 || null,
      upiId: paymentPayload.upiId || null,
      createdAt: new Date().toISOString()
    };
  }
}

export default apiClient;
