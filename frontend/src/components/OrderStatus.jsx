import { useEffect, useState } from 'react';
import { fetchOrder } from '../api/client';

const STATUS_STEPS = ['Order Received', 'Preparing', 'Out for Delivery', 'Delivered'];
const POLL_INTERVAL_MS = 3000;

export default function OrderStatus({ orderId, onStartNewOrder }) {
  const [order, setOrder] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    let timer;

    async function poll() {
      try {
        const data = await fetchOrder(orderId);
        if (cancelled) return;
        setOrder(data);
        if (data.status !== 'Delivered') {
          timer = setTimeout(poll, POLL_INTERVAL_MS);
        }
      } catch (err) {
        if (!cancelled) setError(err.message);
      }
    }

    poll();

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [orderId]);

  if (error) {
    return <p className="field-error" data-testid="order-status-error">{error}</p>;
  }

  if (!order) {
    return <p data-testid="order-status-loading">Loading order status...</p>;
  }

  const currentIndex = STATUS_STEPS.indexOf(order.status);

  return (
    <div className="order-status" data-testid="order-status">
      <h2>Order Confirmed!</h2>
      <p className="order-id">Order ID: {order.id}</p>

      <ol className="status-steps">
        {STATUS_STEPS.map((step, idx) => (
          <li
            key={step}
            className={idx <= currentIndex ? 'status-step done' : 'status-step'}
            data-testid="status-step"
          >
            {step}
          </li>
        ))}
      </ol>

      <div className="order-summary">
        <h3>Order Summary</h3>
        <ul>
          {order.items.map((it) => (
            <li key={it.itemId}>
              {it.name} × {it.quantity} — ₹{it.price * it.quantity}
            </li>
          ))}
        </ul>
        <p>
          <strong>Total: ₹{order.totalAmount}</strong>
        </p>
        <p>Delivering to: {order.customer.name}, {order.customer.address}</p>
      </div>

      <button onClick={onStartNewOrder}>Place Another Order</button>
    </div>
  );
}
