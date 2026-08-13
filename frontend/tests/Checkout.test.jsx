import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import Checkout from '../src/components/Checkout';

describe('Checkout', () => {
  it('does not call onSubmit when the form is invalid', () => {
    const onSubmit = vi.fn();
    render(<Checkout totalAmount={498} onSubmit={onSubmit} onBack={() => {}} submitting={false} />);

    fireEvent.click(screen.getByText('Place Order'));

    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText(/enter a valid phone number/i)).toBeInTheDocument();
  });

  it('calls onSubmit with form data when valid', () => {
    const onSubmit = vi.fn();
    render(<Checkout totalAmount={498} onSubmit={onSubmit} onBack={() => {}} submitting={false} />);

    fireEvent.change(screen.getByPlaceholderText('Ravi Kiran'), { target: { value: 'Ravi Kiran' } });
    fireEvent.change(screen.getByPlaceholderText('House no, street, city'), {
      target: { value: 'MG Road, Bengaluru' },
    });
    fireEvent.change(screen.getByPlaceholderText('9876543210'), { target: { value: '9876543210' } });

    fireEvent.click(screen.getByText('Place Order'));

    expect(onSubmit).toHaveBeenCalledWith({
      name: 'Ravi Kiran',
      address: 'MG Road, Bengaluru',
      phone: '9876543210',
    });
  });

  it('calls onBack when "Back to Cart" is clicked', () => {
    const onBack = vi.fn();
    render(<Checkout totalAmount={498} onSubmit={() => {}} onBack={onBack} submitting={false} />);

    fireEvent.click(screen.getByText('Back to Cart'));
    expect(onBack).toHaveBeenCalledTimes(1);
  });
});
