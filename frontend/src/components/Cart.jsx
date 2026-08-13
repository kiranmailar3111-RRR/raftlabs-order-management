export default function Cart({ cartItems, setQuantity, removeItem, totalAmount, onCheckout }) {
  if (!cartItems.length) {
    return (
      <div className="cart" data-testid="cart">
        <h2>Your Cart</h2>
        <p className="empty-state">Your cart is empty. Add something tasty!</p>
      </div>
    );
  }

  return (
    <div className="cart" data-testid="cart">
      <h2>Your Cart</h2>
      <ul className="cart-list">
        {cartItems.map(({ item, quantity }) => (
          <li key={item.id} className="cart-row" data-testid="cart-row">
            <span className="cart-item-name">{item.name}</span>
            <div className="cart-qty-controls">
              <button
                aria-label={`Decrease quantity of ${item.name}`}
                onClick={() => setQuantity(item.id, quantity - 1)}
              >
                −
              </button>
              <span data-testid="cart-qty">{quantity}</span>
              <button
                aria-label={`Increase quantity of ${item.name}`}
                onClick={() => setQuantity(item.id, quantity + 1)}
              >
                +
              </button>
            </div>
            <span className="cart-item-price">₹{item.price * quantity}</span>
            <button
              className="cart-remove-btn"
              aria-label={`Remove ${item.name} from cart`}
              onClick={() => removeItem(item.id)}
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
      <div className="cart-total">
        <strong>Total: ₹{totalAmount}</strong>
      </div>
      <button className="checkout-btn" onClick={onCheckout}>
        Proceed to Checkout
      </button>
    </div>
  );
}
