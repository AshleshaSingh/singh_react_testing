import {
    type CartItem,
    calculateItemTotal,
    calculateSubtotal,
    calculateDiscount,
    calculateTax,
    calculateTotal,
    formatCurrency,
    isValidQuantity,
  } from './cartUtils';
  
  describe('cartUtils', () => {
    describe('calculateItemTotal', () => {
      it('should return price × quantity', () => {
        const item: CartItem = { id: 1, name: 'A', price: 12.5, quantity: 4 };
        expect(calculateItemTotal(item)).toBeCloseTo(50);
      });
  
      it('should handle quantity of 1 correctly', () => {
        const item: CartItem = { id: 2, name: 'B', price: 7.99, quantity: 1 };
        expect(calculateItemTotal(item)).toBeCloseTo(7.99);
      });
    });
  
    describe('calculateSubtotal', () => {
      it('should be 0 when there are no items', () => {
        expect(calculateSubtotal([])).toBe(0);
      });
  
      it('should sum the totals of all items', () => {
        const items: CartItem[] = [
          { id: 1, name: 'A', price: 10, quantity: 2 },  // 20
          { id: 2, name: 'B', price: 5.5, quantity: 3 }, // 16.5
        ];
        expect(calculateSubtotal(items)).toBeCloseTo(36.5);
      });
    });
  
    describe('calculateDiscount', () => {
      it('should return 0 when subtotal is below $50 (e.g., 49.99)', () => {
        expect(calculateDiscount(49.99)).toBeCloseTo(0);
      });
  
      it('should return 5% for subtotal in [50, 100)', () => {
        expect(calculateDiscount(50)).toBeCloseTo(2.5);
        expect(calculateDiscount(99.99)).toBeCloseTo(4.9995);
      });
  
      it('should return 10% for subtotal ≥ 100', () => {
        expect(calculateDiscount(100)).toBeCloseTo(10);
        expect(calculateDiscount(250)).toBeCloseTo(25);
      });
    });
  
    describe('calculateTax', () => {
      it('should return 8% of the given amount', () => {
        expect(calculateTax(100)).toBeCloseTo(8);
        expect(calculateTax(37.5)).toBeCloseTo(3);
      });
  
      it('should return 0 when amount is 0', () => {
        expect(calculateTax(0)).toBe(0);
      });
    });
  
    describe('calculateTotal (integration)', () => {
      it('should compute total with no discount when subtotal < $50', () => {
        const items: CartItem[] = [{ id: 1, name: 'A', price: 10, quantity: 2 }]; // 20
        // tax = 1.6, total = 21.6
        expect(calculateTotal(items)).toBeCloseTo(21.6, 2);
      });
  
      it('should compute total with 5% discount when subtotal in [50, 100)', () => {
        const items: CartItem[] = [{ id: 1, name: 'B', price: 25, quantity: 2 }]; // 50
        expect(calculateTotal(items)).toBeCloseTo(51.3, 2);
      });
  
      it('should compute total with 10% discount when subtotal ≥ 100', () => {
        const items: CartItem[] = [{ id: 2, name: 'D', price: 50, quantity: 2 }]; // 100
        expect(calculateTotal(items)).toBeCloseTo(97.2, 2);
      });
  
      it('should round to two decimals on floating values near boundaries', () => {
        // 99.99 triggers 5% discount path → final should be 102.59 after rounding
        const items: CartItem[] = [{ id: 1, name: 'C', price: 33.33, quantity: 3 }];
        expect(calculateTotal(items)).toBe(102.59);
      });
  
      it('should return 0 when the cart is empty', () => {
        expect(calculateTotal([])).toBe(0);
      });
    });
  
    describe('formatCurrency', () => {
      it('should format with $ and two decimal places', () => {
        expect(formatCurrency(0)).toBe('$0.00');
        expect(formatCurrency(1)).toBe('$1.00');
        expect(formatCurrency(12.3456)).toBe('$12.35');
      });
    });
  
    describe('isValidQuantity', () => {
      it('should return true for positive integers', () => {
        expect(isValidQuantity(1)).toBe(true);
        expect(isValidQuantity(5)).toBe(true);
      });
  
      it('should return false for 0, negatives, non-integers, NaN, Infinity', () => {
        expect(isValidQuantity(0 as unknown as number)).toBe(false);
        expect(isValidQuantity(-1)).toBe(false);
        expect(isValidQuantity(1.5 as unknown as number)).toBe(false);
        expect(isValidQuantity(Number.NaN)).toBe(false);
        expect(isValidQuantity(Number.POSITIVE_INFINITY as unknown as number)).toBe(false);
      });
    });
  });
  