import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import MenuList from '../src/components/MenuList';

const sampleItems = [
  { id: 'item-1', name: 'Margherita Pizza', description: 'Cheesy', price: 249, image: 'x.jpg' },
  { id: 'item-2', name: 'Cheeseburger', description: 'Juicy', price: 179, image: 'y.jpg' },
];

describe('MenuList', () => {
  it('renders all menu items', () => {
    render(<MenuList items={sampleItems} onAdd={() => {}} />);
    expect(screen.getAllByTestId('menu-item')).toHaveLength(2);
    expect(screen.getByText('Margherita Pizza')).toBeInTheDocument();
    expect(screen.getByText('Cheeseburger')).toBeInTheDocument();
  });

  it('shows an empty state when there are no items', () => {
    render(<MenuList items={[]} onAdd={() => {}} />);
    expect(screen.getByText(/no menu items available/i)).toBeInTheDocument();
  });

  it('calls onAdd with the correct item when "Add to Cart" is clicked', () => {
    const onAdd = vi.fn();
    render(<MenuList items={sampleItems} onAdd={onAdd} />);

    fireEvent.click(screen.getByLabelText('Add Margherita Pizza to cart'));

    expect(onAdd).toHaveBeenCalledTimes(1);
    expect(onAdd).toHaveBeenCalledWith(sampleItems[0]);
  });
});
