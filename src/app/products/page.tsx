import { prisma } from "@/lib/prisma";
import ProductCard from "@/components/ProductCard";

interface Props {
  searchParams: { search?: string; page?: string };
}

export default async function ProductsPage({ searchParams }: Props) {
  const search = searchParams.search || "";
  const page = parseInt(searchParams.page || "1");
  const limit = 12;

  const where: Record<string, unknown> = {};
  if (search) {
    where.name = { contains: search, mode: "insensitive" };
  }

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: { vendor: { select: { id: true, shopName: true } } },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.product.count({ where }),
  ]);

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <h1 className="text-2xl font-bold text-gray-900">商品目錄</h1>
        <form className="flex gap-2" action="/products" method="GET">
          <input
            type="text"
            name="search"
            defaultValue={search}
            placeholder="搜尋桌遊..."
            className="border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            type="submit"
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-indigo-700 transition"
          >
            搜尋
          </button>
        </form>
      </div>

      {products.length > 0 ? (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map((product: any) => (
              <ProductCard
                key={product.id}
                id={product.id}
                name={product.name}
                imageUrl={product.imageUrl}
                basePrice={product.basePrice.toString()}
                minPlayers={product.minPlayers}
                maxPlayers={product.maxPlayers}
                vendorName={product.vendor.shopName}
              />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-8">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <a
                  key={p}
                  href={`/products?search=${search}&page=${p}`}
                  className={`px-4 py-2 rounded-lg text-sm ${
                    p === page
                      ? "bg-indigo-600 text-white"
                      : "bg-white border text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  {p}
                </a>
              ))}
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-20 text-gray-400">
          <p className="text-xl">
            {search ? `找不到「${search}」相關的商品` : "目前還沒有商品"}
          </p>
        </div>
      )}
    </div>
  );
}
