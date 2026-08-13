import { useState } from 'react';

export default function Checkout({ totalAmount, onSubmit, onBack, submitting, error }) {
  const [form, setForm] = useState({ name: '', address: '', phone: '' });
  const [touched, setTouched] = useState(false);

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    setTouched(true);
    if (!form.name.trim() || !form.address.trim() || !/^\+?[0-9]{7,15}$/.test(form.phone.trim())) {
      return;
    }
    onSubmit(form);
  }

  const phoneInvalid = touched && !/^\+?[0-9]{7,15}$/.test(form.phone.trim());

  return (
    <div className="checkout" data-testid="checkout">
      <h2>Delivery Details</h2>
      <form onSubmit={handleSubmit} noValidate>
        <label>
          Full Name
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Ravi Kiran"
            required
          />
        </label>
        <label>
          Delivery Address
          <textarea
            name="address"
            value={form.address}
            onChange={handleChange}
            placeholder="House no, street, city"
            required
          />
        </label>
        <label>
          Phone Number
          <input
            name="phone"
            value={form.phone}
            onChange={handleChange}
            placeholder="9876543210"
            required
          />
          {phoneInvalid && <span className="field-error">Enter a valid phone number</span>}
        </label>

        <div className="checkout-total">
          <strong>Order Total: ₹{totalAmount}</strong>
        </div>

        {error && <p className="field-error">{error}</p>}

        <div className="checkout-actions">
          <button type="button" onClick={onBack} disabled={submitting}>
            Back to Cart
          </button>
          <button type="submit" disabled={submitting}>
            {submitting ? 'Placing Order...' : 'Place Order'}
          </button>
        </div>
      </form>
    </div>
  );
}
