// PURE cart calculations (no React, no store), so they are easy to unit test.

export function getTotalItems(items) {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

// money is rounded to cents so 0.1 + 0.2 never shows 0.30000000000000004
export function getTotalPrice(items) {
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return Math.round(total * 100) / 100;
}

export function formatPrice(amount) {
  return "$" + Number(amount).toFixed(2);
}
