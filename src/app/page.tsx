import Link from "next/link";
import { prisma } from "@/lib/prisma";
import GroupBuyCard from "@/components/GroupBuyCard";

async function getActiveGroupBuys() {
  return prisma.groupBuy.findMany({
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
      _count: { select: { participations: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 6,
  });
}

export default async function HomePage() {
  const groupBuys = await getActiveGroupBuys();

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-indigo-600 to-purple-700 text-white">
        <div className="max-w-7xl mx-auto px-4 py-20 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">
              桌遊團購，一起玩更划算
            </h1>
            <p className="mt-4 text-xl text-indigo-100 max-w-2xl mx-auto">
              BGHut
              是台灣最大的桌遊團購平台，揪團買桌遊享受批發價，讓你用最優惠的價格收藏心愛的桌遊！
            </p>
            <div className="mt-8 flex justify-center gap-4">
              <Link
                href="/group-buys"
                className="bg-white text-indigo-600 px-6 py-3 rounded-lg font-semibold hover:bg-indigo-50 transition"
              >
                瀏覽團購
              </Link>
              <Link
                href="/products"
                className="border-2 border-white text-white px-6 py-3 rounded-lg font-semibold hover:bg-white/10 transition"
              >
                逛逛商品
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-3 gap-8">
          <div className="text-center p-6">
            <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">🎲</span>
            </div>
            <h3 className="text-lg font-semibold">超多桌遊可選</h3>
            <p className="mt-2 text-gray-600">
              各大桌遊廠商進駐，從派對遊戲到策略大作，應有盡有
            </p>
          </div>
          <div className="text-center p-6">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">💰</span>
            </div>
            <h3 className="text-lg font-semibold">團購更便宜</h3>
            <p className="mt-2 text-gray-600">
              達到最低成團人數即享團購優惠價，人越多越划算
            </p>
          </div>
          <div className="text-center p-6">
            <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">🤝</span>
            </div>
            <h3 className="text-lg font-semibold">社群登入超方便</h3>
            <p className="mt-2 text-gray-600">
              支援 Facebook 和 LINE 帳號一鍵登入，免註冊直接開團
            </p>
          </div>
        </div>
      </section>

      {/* Active Group Buys */}
      <section className="max-w-7xl mx-auto px-4 pb-20 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-2xl font-bold text-gray-900">熱門團購中</h2>
          <Link
            href="/group-buys"
            className="text-indigo-600 hover:text-indigo-800 font-medium"
          >
            查看全部 →
          </Link>
        </div>

        {groupBuys.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {groupBuys.map((gb: any) => (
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
        ) : (
          <div className="text-center py-16 text-gray-400">
            <p className="text-xl">目前還沒有進行中的團購</p>
            <p className="mt-2">快來成為第一個開團的賣家吧！</p>
          </div>
        )}
      </section>
    </div>
  );
}
