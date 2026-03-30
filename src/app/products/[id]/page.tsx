import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import GroupBuyCard from "@/components/GroupBuyCard";

interface Props {
  params: { id: string };
}

export default async function ProductDetailPage({ params }: Props) {
  const product = await prisma.product.findUnique({
    where: { id: params.id },
    include: {
      vendor: { select: { id: true, shopName: true, description: true } },
      groupBuys: {
        where: {
          status: { in: ["OPEN", "REACHED"] },
          endDate: { gt: new Date() },
        },
        include: {
          product: {
            select: {
              id: true,
              name: true,
              imageUrl: true,
              vendor: { select: { shopName: true } },
            },
          },
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!product) {
    notFound();
  }

  const playerRange =
    product.minPlayers && product.maxPlayers
      ? `${product.minPlayers}-${product.maxPlayers} 人`
      : product.minPlayers
        ? `${product.minPlayers}+ 人`
        : "未標示";

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid md:grid-cols-2 gap-8">
        {/* Image */}
        <div className="aspect-square bg-gray-100 rounded-xl overflow-hidden">
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400">
              <svg
                className="w-32 h-32"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1}
                  d="M14 10l-2 1m0 0l-2-1m2 1v2.5M20 7l-2 1m2-1l-2-1m2 1v2.5M14 4l-2-1-2 1M4 7l2-1M4 7l2 1M4 7v2.5M12 21l-2-1m2 1l2-1m-2 1v-2.5M6 18l-2-1v-2.5M18 18l2-1v-2.5"
                />
              </svg>
            </div>
          )}
        </div>

        {/* Details */}
        <div>
          <p className="text-sm text-indigo-600 font-medium">
            {product.vendor.shopName}
          </p>
          <h1 className="text-3xl font-bold text-gray-900 mt-1">
            {product.name}
          </h1>

          <div className="mt-4 flex items-baseline gap-4">
            <span className="text-3xl font-bold text-indigo-600">
              {formatPrice(product.basePrice.toString())}
            </span>
            <span className="text-sm text-gray-400">原價</span>
          </div>

          <div className="mt-6 space-y-3">
            <div className="flex items-center gap-3 text-gray-600">
              <span className="text-sm font-medium w-20">遊戲人數</span>
              <span>{playerRange}</span>
            </div>
          </div>

          {product.description && (
            <div className="mt-6">
              <h3 className="font-medium text-gray-900">商品描述</h3>
              <p className="mt-2 text-gray-600 whitespace-pre-line">
                {product.description}
              </p>
            </div>
          )}

          {product.vendor.description && (
            <div className="mt-6 p-4 bg-gray-50 rounded-lg">
              <h3 className="font-medium text-gray-900">
                關於 {product.vendor.shopName}
              </h3>
              <p className="mt-1 text-sm text-gray-600">
                {product.vendor.description}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Active Group Buys for this product */}
      {product.groupBuys.length > 0 && (
        <div className="mt-12">
          <h2 className="text-xl font-bold text-gray-900 mb-6">
            此商品的團購活動
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {product.groupBuys.map((gb: any) => (
              <GroupBuyCard
                key={gb.id}
                id={gb.id}
                title={gb.title}
                groupPrice={gb.groupPrice.toString()}
                minQuantity={gb.minQuantity}
                maxQuantity={gb.maxQuantity}
                currentQuantity={gb.currentQuantity}
                status={gb.status}
                endDate={gb.endDate.toISOString()}
                productName={gb.product.name}
                productImage={gb.product.imageUrl}
                vendorName={gb.product.vendor.shopName}
              />
            ))}
          </div>
        </div>
      )}

      <div className="mt-8">
        <Link
          href="/products"
          className="text-indigo-600 hover:text-indigo-800"
        >
          ← 返回商品目錄
        </Link>
      </div>
    </div>
  );
}
