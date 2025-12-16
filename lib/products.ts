export interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  stock: number;
  created_at: string;
}

export const products: Product[] = Array.from({ length: 20 }, (_, i) => {
  const id = i + 1;

  const categories = ["Mobile", "Laptop", "Accessories", "Electronics"];
  const category = categories[id % categories.length];

  return {
    id,
    name: `${category} Product ${id}`,
    category,
    price: 3000 + id * 750,
    stock: 10 + (id % 40),
    created_at: `2024-${String((id % 12) + 1).padStart(2, "0")}-${String(
      (id % 28) + 1
    ).padStart(2, "0")}`,
  };
});
