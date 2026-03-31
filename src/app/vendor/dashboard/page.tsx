import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPrice, formatDate } from "@/lib/utils";
import GroupBuyProgress from "@/components/GroupBuyProgress";

export default async function VendorDashboardPage() {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "VENDOR") {
    redirect("/auth/signin");
  }

  const vendor = await prisma.vendor.findUnique({
    where: { userId: session.user.id },
    include: {
      products: {
        include: {
          groupBuys: {
            where: { status: { in: ["OPEN", "REACHED"] } },
            orderBy: { createdAt: "desc" },
          },
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!vendor) {
    redirect("/vendor/register");
  }

  const totalProducts = vendor.products.length;
  const activeGroupBuys = vendor.products.reduce(
    (sum: number, p: any) => sum + p.groupBuys.length,
    0
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {vendor.shopName}
          </h1>
          <p className="text-gray-500">賣家中心</p>
        </div>
        <Link
          href="/vendor/products/new"
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-indigo-700 transition"
        >
          + 新增商品
        </Link>
      </div>

      {/* Stats */}
      <div className="grid sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-white p-6 rounded-xl border">
          <p className="text-sm text-gray-500">商品數量</p>
          <p className="text-2xl font-bold text-gray-900">{totalProducts}</p>
        </div>
        <div className="bg-white p-6 rounded-xl border">
          <p className="text-sm text-gray-500">進行中團購</p>
          <p className="text-2xl font-bold text-gray-900">{activeGroupBuys}</p>
        </div>
        <div className="bg-white p-6 rounded-xl border">
          <p className="text-sm text-gray-500">帳號狀態</p>
          <p className="text-2xl font-bold text-green-600">
            {vendor.verified ? "已認證" : "待認證"}
          </p>
        </div>
      </div>

      {/* Products */}
      <h2 className="text-xl font-bold text-gray-900 mb-4">我的商品</h2>
      {vendor.products.length > 0 ? (
        <div className="space-y-4">
          {vendor.products.map((product: any) => (
            <div
              key={product.id}
              className="bg-white rounded-xl border p-4 flex flex-col sm:flex-row gap-4"
            >
              <div className="w-full sm:w-32 h-24 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                {product.imageUrl ? (
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400 text-2xl">
                    🎲
                  </div>
                )}
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900">{product.name}</h3>
                <p className="text-sm text-gray-500">
                  原價 {formatPrice(product.basePrice.toString())}
                </p>
                {product.groupBuys.length > 0 && (
                  <div className="mt-2 space-y-2">
                    {product.groupBuys.map((gb: any) => (
                      <div
                        key={gb.id}
                        className="text-sm bg-gray-50 p-2 rounded"
                      >
                        <span className="font-medium">{gb.title}</span>
                        <span className="text-gray-400 mx-2">·</span>
                        <span className="text-gray-500">
                          截止 {formatDate(gb.endDate)}
                        </span>
                        <div className="mt-1">
                          <GroupBuyProgress
                            current={gb.currentQuantity}
                            min={gb.minQuantity}
                            max={gb.maxQuantity}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex sm:flex-col gap-2 sm:items-end">
                <Link
                  href={`/vendor/products/${product.id}/group-buy`}
                  className="text-sm text-indigo-600 hover:text-indigo-800"
                >
                  建立團購
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 text-gray-400">
          <p>還沒有商品</p>
          <Link
            href="/vendor/products/new"
            className="mt-2 inline-block text-indigo-600"
          >
            新增第一個商品
          </Link>
        </div>
      )}
    </div>
  );
}
