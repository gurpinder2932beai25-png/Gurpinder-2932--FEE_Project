// PURE helpers to filter and sort product lists (used by the Product Manager).

// keeps products whose title OR category contains the text (ignores upper/lower case)
export function filterProducts(products, text) {
  const search = text.trim().toLowerCase();
  if (search === "") return products;

  return products.filter(
    (p) => p.title.toLowerCase().includes(search) || p.category.toLowerCase().includes(search)
  );
}

export const productSortOptions = [
  { value: "id", label: "Newest / default" },
  { value: "title", label: "Title A-Z" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "stock", label: "Stock: most first" },
];

// returns a NEW sorted array, the original list is never changed
export function sortProducts(products, sortKey) {
  const copy = [...products];

  switch (sortKey) {
    case "title":
      return copy.sort((a, b) => a.title.localeCompare(b.title));
    case "price-asc":
      return copy.sort((a, b) => a.price - b.price);
    case "price-desc":
      return copy.sort((a, b) => b.price - a.price);
    case "stock":
      return copy.sort((a, b) => b.stock - a.stock);
    default:
      return products;
  }
}

// numbers shown at the top of the product table
export function getProductStats(products) {
  const totalStock = products.reduce((sum, p) => sum + Number(p.stock), 0);
  const inventoryValue = products.reduce((sum, p) => sum + Number(p.price) * Number(p.stock), 0);
  return { count: products.length, totalStock, inventoryValue: Math.round(inventoryValue * 100) / 100 };
}
