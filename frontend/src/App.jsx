import { useEffect, useState } from 'react';
import MenuList from './components/MenuList';
import Cart from './components/Cart';
import Checkout from './components/Checkout';
import OrderStatus from './components/OrderStatus';
import { fetchMenu, placeOrder } from './api/client';
import { useCart } from './hooks/useCart';

// Simple view-based flow: menu -> checkout -> confirmation
const VIEWS = { MENU: 'menu', CHECKOUT: 'checkout', CONFIRMATION: 'confirmation' };

export default function App() {
  const [menuItems, setMenuItems] = useState([]);
  const [menuError, setMenuError] = useState(null);
  const [view, setView] = useState(VIEWS.MENU);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [orderError, setOrderError] = useState(null);
  const [placedOrderId, setPlacedOrderId] = useState(null);

  const { cartItems, addItem, removeItem, setQuantity, clearCart, totalAmount } = useCart();

  useEffect(() => {
    fetchMenu()
      .then(setMenuItems)
      .catch((err) => setMenuError(err.message));
  }, []);

  async function handlePlaceOrder(customer) {
    setPlacingOrder(true);
    setOrderError(null);
    try {
      const items = cartItems.map(({ item, quantity }) => ({ itemId: item.id, quantity }));
      const order = await placeOrder({ items, customer });
      setPlacedOrderId(order.id);
      clearCart();
      setView(VIEWS.CONFIRMATION);
    } catch (err) {
      setOrderError(err.message);
    } finally {
      setPlacingOrder(false);
    }
  }

  function handleStartNewOrder() {
    setPlacedOrderId(null);
    setView(VIEWS.MENU);
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>🍔 RaftEats</h1>
        <p>Order Management Demo</p>
      </header>

      {menuError && <p className="field-error">Failed to load menu: {menuError}</p>}

      {view === VIEWS.MENU && (
        <div className="main-layout">
          <section className="menu-section">
            <MenuList items={menuItems} onAdd={addItem} />
          </section>
          <aside className="cart-section">
            <Cart
              cartItems={cartItems}
              setQuantity={setQuantity}
              removeItem={removeItem}
              totalAmount={totalAmount}
              onCheckout={() => setView(VIEWS.CHECKOUT)}
            />
          </aside>
        </div>
      )}

      {view === VIEWS.CHECKOUT && (
        <Checkout
          totalAmount={totalAmount}
          onSubmit={handlePlaceOrder}
          onBack={() => setView(VIEWS.MENU)}
          submitting={placingOrder}
          error={orderError}
        />
      )}

      {view === VIEWS.CONFIRMATION && placedOrderId && (
        <OrderStatus orderId={placedOrderId} onStartNewOrder={handleStartNewOrder} />
      )}
    </div>
  );
}
