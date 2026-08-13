import { useMemo, useState } from 'react';

// Cart is keyed by menu item id -> { item, quantity }
export function useCart() {
  const [cart, setCart] = useState({});

  function addItem(item) {
    setCart((prev) => {
      const existing = prev[item.id];
      return {
        ...prev,
        [item.id]: {
          item,
          quantity: existing ? existing.quantity + 1 : 1,
        },
      };
    });
  }

  function removeItem(itemId) {
    setCart((prev) => {
      const next = { ...prev };
      delete next[itemId];
      return next;
    });
  }

  function setQuantity(itemId, quantity) {
    setCart((prev) => {
      if (quantity <= 0) {
        const next = { ...prev };
        delete next[itemId];
        return next;
      }
      return {
        ...prev,
        [itemId]: { ...prev[itemId], quantity },
      };
    });
  }

  function clearCart() {
    setCart({});
  }

  const cartItems = useMemo(() => Object.values(cart), [cart]);

  const totalAmount = useMemo(
    () => cartItems.reduce((sum, { item, quantity }) => sum + item.price * quantity, 0),
    [cartItems]
  );

  const totalCount = useMemo(
    () => cartItems.reduce((sum, { quantity }) => sum + quantity, 0),
    [cartItems]
  );

  return { cartItems, addItem, removeItem, setQuantity, clearCart, totalAmount, totalCount };
}
