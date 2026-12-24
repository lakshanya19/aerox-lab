export function formatInr(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function generateId(prefix = 'id'): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}_${Date.now().toString(36)}`;
}

export function calculateShippingInr(subtotal: number): number {
  if (subtotal === 0) return 0;
  return subtotal >= 15000 ? 0 : 499;
}

export function getTotalStock(sizesStock: Record<string, number>): number {
  return Object.values(sizesStock).reduce((sum, qty) => sum + (qty || 0), 0);
}
