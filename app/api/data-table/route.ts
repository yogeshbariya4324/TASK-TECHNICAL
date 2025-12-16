import { NextResponse } from "next/server";
import { products, Product } from "@/lib/products";

export async function GET(req: Request) {
  const url = new URL(req.url);

  const limit = parseInt(url.searchParams.get("limit") || "10");
  const offset = parseInt(url.searchParams.get("offset") || "0");

  const sortBy = url.searchParams.get("sortBy") || "id";
  const sortOrder = url.searchParams.get("sortOrder") === "asc" ? "asc" : "desc";
  const search = (url.searchParams.get("search") || "").toLowerCase();

  // 🔍 SEARCH
  let filtered: Product[] = products;

  if (search) {
    filtered = filtered.filter(p =>
      p.name.toLowerCase().includes(search) ||
      p.category.toLowerCase().includes(search) ||
      String(p.price).includes(search)
    );
  }

  // 🔃 SORTING
  filtered.sort((a: any, b: any) => {
    const aVal = a[sortBy];
    const bVal = b[sortBy];

    if (aVal < bVal) return sortOrder === "asc" ? -1 : 1;
    if (aVal > bVal) return sortOrder === "asc" ? 1 : -1;
    return 0;
  });

  // 📄 PAGINATION
  const paginatedData = filtered.slice(offset, offset + limit);

  return NextResponse.json({
    data: paginatedData,
    meta: {
      totalRows: filtered.length,
      currentPage: Math.floor(offset / limit) + 1,
      pageSize: limit,
      totalPages: Math.ceil(filtered.length / limit),
    },
  });
}
