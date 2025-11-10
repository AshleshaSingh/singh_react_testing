import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ShoppingCart } from './ShoppingCart';

const typeInto = (label: string, value: string) => {
  const input = screen.getByLabelText(label) as HTMLInputElement;
  return userEvent.type(input, value);
};

describe('<ShoppingCart />', () => {
  beforeEach(() => {
    // Make item IDs deterministic
    let seed = 1700000000000;
    vi.spyOn(Date, 'now').mockImplementation(() => (seed += 1));
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should render empty state on first load', () => {
    render(<ShoppingCart />);
    expect(screen.getByText(/your cart is empty/i)).toBeInTheDocument();
  });

  it('should add an item when name and price are valid and then clear inputs', async () => {
    render(<ShoppingCart />);
    await typeInto('Product name', 'Apple');
    await typeInto('Product price', '2.50');
    await userEvent.click(screen.getByRole('button', { name: /add to cart/i }));

    expect(screen.getByText('Apple')).toBeInTheDocument();
    expect(screen.getByText('$2.50')).toBeInTheDocument();
    expect(screen.getByText(/Subtotal:/i)).toBeInTheDocument();

    expect(screen.getByLabelText('Product name')).toHaveValue('');
    const priceInput = screen.getByLabelText('Product price') as HTMLInputElement;
    expect(priceInput.value).toBe('');
  });

  it('should refuse to add when name is blank or price is invalid', async () => {
    render(<ShoppingCart />);

    // Blank name
    await typeInto('Product price', '5');
    await userEvent.click(screen.getByRole('button', { name: /add to cart/i }));
    expect(screen.getByText(/your cart is empty/i)).toBeInTheDocument();

    // Invalid price (<= 0)
    await userEvent.clear(screen.getByLabelText('Product price'));
    await typeInto('Product name', 'Banana');
    await typeInto('Product price', '0');
    await userEvent.click(screen.getByRole('button', { name: /add to cart/i }));
    expect(screen.getByText(/your cart is empty/i)).toBeInTheDocument();

    // NaN price
    await userEvent.clear(screen.getByLabelText('Product price'));
    await userEvent.clear(screen.getByLabelText('Product name'));
    await typeInto('Product name', 'Grape');
    await typeInto('Product price', 'abc');
    await userEvent.click(screen.getByRole('button', { name: /add to cart/i }));
    expect(screen.getByText(/your cart is empty/i)).toBeInTheDocument();
  });

  it('should remove an existing item', async () => {
    render(<ShoppingCart />);
    await typeInto('Product name', 'Milk');
    await typeInto('Product price', '3.00');
    await userEvent.click(screen.getByRole('button', { name: /add to cart/i }));
    expect(screen.getByText('Milk')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: /remove/i }));
    expect(screen.getByText(/your cart is empty/i)).toBeInTheDocument();
  });

  it('should update quantity via input and recalculate price summary', async () => {
    render(<ShoppingCart />);
    await typeInto('Product name', 'Bread');
    await typeInto('Product price', '10');
    await userEvent.click(screen.getByRole('button', { name: /add to cart/i }));

    const qty = screen.getByLabelText('Quantity for Bread') as HTMLInputElement;
    expect(qty).toHaveValue(1);

    await userEvent.clear(qty);
    await userEvent.type(qty, '3');

    expect(screen.getByText('Subtotal: $30.00')).toBeInTheDocument();
    expect(screen.getByText('Discount: -$0.00')).toBeInTheDocument();
    expect(screen.getByText('Tax: $2.40')).toBeInTheDocument();
    expect(screen.getByText('Total: $32.40')).toBeInTheDocument();
  });

  it('should ignore updates that set quantity below 1', async () => {
    render(<ShoppingCart />);
    await typeInto('Product name', 'Eggs');
    await typeInto('Product price', '2');
    await userEvent.click(screen.getByRole('button', { name: /add to cart/i }));

    const qty = screen.getByLabelText('Quantity for Eggs') as HTMLInputElement;
    expect(qty).toHaveValue(1);

    await userEvent.clear(qty);
    await userEvent.type(qty, '0'); // early return in updateQuantity
    // Put back to valid to assert state stayed in a sane place
    await userEvent.clear(qty);
    await userEvent.type(qty, '1');
    expect(screen.getByText('Subtotal: $2.00')).toBeInTheDocument();
  });

  it('should clear the cart and return to empty state', async () => {
    render(<ShoppingCart />);
    await typeInto('Product name', 'Item1');
    await typeInto('Product price', '20');
    await userEvent.click(screen.getByRole('button', { name: /add to cart/i }));
    await typeInto('Product name', 'Item2');
    await typeInto('Product price', '30');
    await userEvent.click(screen.getByRole('button', { name: /add to cart/i }));

    expect(screen.getByText('Subtotal: $50.00')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /clear cart/i }));
    expect(screen.getByText(/your cart is empty/i)).toBeInTheDocument();
  });

  it('should apply 5% and 10% discount exactly at the tier boundaries', async () => {
    render(<ShoppingCart />);

    // $50 → 5%
    await typeInto('Product name', 'Tier5');
    await typeInto('Product price', '50');
    await userEvent.click(screen.getByRole('button', { name: /add to cart/i }));
    expect(screen.getByText('Subtotal: $50.00')).toBeInTheDocument();
    expect(screen.getByText('Discount: -$2.50')).toBeInTheDocument();
    expect(screen.getByText('Tax: $3.80')).toBeInTheDocument();
    expect(screen.getByText('Total: $51.30')).toBeInTheDocument();

    // remove and test 10%
    await userEvent.click(screen.getByRole('button', { name: /remove/i }));
    expect(screen.getByText(/your cart is empty/i)).toBeInTheDocument();

    await typeInto('Product name', 'Tier10');
    await typeInto('Product price', '100');
    await userEvent.click(screen.getByRole('button', { name: /add to cart/i }));
    expect(screen.getByText('Subtotal: $100.00')).toBeInTheDocument();
    expect(screen.getByText('Discount: -$10.00')).toBeInTheDocument();
    expect(screen.getByText('Tax: $7.20')).toBeInTheDocument();
    expect(screen.getByText('Total: $97.20')).toBeInTheDocument();
  });

  it('should compute combined totals correctly across multiple items and edits', async () => {
    render(<ShoppingCart />);
    await typeInto('Product name', 'Pen');
    await typeInto('Product price', '5.50');
    await userEvent.click(screen.getByRole('button', { name: /add to cart/i }));

    await typeInto('Product name', 'Notebook');
    await typeInto('Product price', '12.40');
    await userEvent.click(screen.getByRole('button', { name: /add to cart/i }));

    // 5.50 + 12.40 = 17.90
    expect(screen.getByText('Subtotal: $17.90')).toBeInTheDocument();
    expect(screen.getByText('Discount: -$0.00')).toBeInTheDocument();
    expect(screen.getByText('Tax: $1.43')).toBeInTheDocument();
    expect(screen.getByText('Total: $19.33')).toBeInTheDocument();

    // Change Pen qty → 3*5.5 + 12.4 = 28.9
    const qtyPen = screen.getByLabelText('Quantity for Pen') as HTMLInputElement;
    await userEvent.clear(qtyPen);
    await userEvent.type(qtyPen, '3');

    expect(screen.getByText('Subtotal: $28.90')).toBeInTheDocument();
    expect(screen.getByText('Discount: -$0.00')).toBeInTheDocument();
    expect(screen.getByText('Tax: $2.31')).toBeInTheDocument();
    expect(screen.getByText('Total: $31.21')).toBeInTheDocument();
  });
});
