import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import Cart from '../src/components/Cart';

const cartItems = [
  { item: { id: 'item-1', name: 'Margherita Pizza', price: 249 }, quantity: 2 },
];

describe('Cart', () => {
  it('shows an empty state when the cart has no items', () => {
    render(
      <Cart cartItems={[]} setQuantity={() => {}} removeItem={() => {}} totalAmount={0} onCheckout={() => {}} />
    );
    expect(screen.getByText(/your cart is empty/i)).toBeInTheDocument();
  });

  it('renders cart rows with correct quantity and total', () => {
    render(
      <Cart
        cartItems={cartItems}
        setQuantity={() => {}}
        removeItem={() => {}}
        totalAmount={498}
        onCheckout={() => {}}
      />
    );

    expect(screen.getByText('Margherita Pizza')).toBeInTheDocument();
    expect(screen.getByTestId('cart-qty')).toHaveTextContent('2');
    expect(screen.getByText('Total: ₹498')).toBeInTheDocument();
  });

  it('calls setQuantity when increase/decrease buttons are clicked', () => {
    const setQuantity = vi.fn();
    render(
      <Cart
        cartItems={cartItems}
        setQuantity={setQuantity}
        removeItem={() => {}}
        totalAmount={498}
        onCheckout={() => {}}
      />
    );

    fireEvent.click(screen.getByLabelText('Increase quantity of Margherita Pizza'));
    expect(setQuantity).toHaveBeenCalledWith('item-1', 3);

    fireEvent.click(screen.getByLabelText('Decrease quantity of Margherita Pizza'));
    expect(setQuantity).toHaveBeenCalledWith('item-1', 1);
  });

  it('calls onCheckout when "Proceed to Checkout" is clicked', () => {
    const onCheckout = vi.fn();
    render(
      <Cart
        cartItems={cartItems}
        setQuantity={() => {}}
        removeItem={() => {}}
        totalAmount={498}
        onCheckout={onCheckout}
      />
    );

    fireEvent.click(screen.getByText('Proceed to Checkout'));
    expect(onCheckout).toHaveBeenCalledTimes(1);
  });
});
