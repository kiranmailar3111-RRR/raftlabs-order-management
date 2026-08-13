// Base URL comes from an env var so we can point at the deployed backend
// (Render/Railway) in production and localhost during development.
const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api';

async function handleResponse(res) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = data?.details?.join(', ') || data?.error || 'Something went wrong';
    throw new Error(message);
  }
  return data;
}

export async function fetchMenu() {
  const res = await fetch(`${BASE_URL}/menu`);
  return handleResponse(res);
}

export async function placeOrder({ items, customer }) {
  const res = await fetch(`${BASE_URL}/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ items, customer }),
  });
  return handleResponse(res);
}

export async function fetchOrder(orderId) {
  const res = await fetch(`${BASE_URL}/orders/${orderId}`);
  return handleResponse(res);
}
