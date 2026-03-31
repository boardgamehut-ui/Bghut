import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatPrice, formatDate } from "@/lib/utils";
import GroupBuyProgress from "@/components/GroupBuyProgress";
import JoinGroupBuyForm from "@/components/JoinGroupBuyForm";

interface Props {
  params: { id: string };
}

export default async function GroupBuyDetailPage({ params }: Props) {
  const groupBuy = await prisma.groupBuy.findUnique({
    where: { id: params.id },
    include: {
      product: {
        include: {
          vendor: { select: { id: true, shopName: true, description: true } },
        },
      },
      participations: {
        include: {
          user: { select: { id: true, name: true, image: true } },
        },
        orderBy: { joinedAt: "asc" },
      },
    },
  });

  if (!groupBuy) {
    notFound();
  }

  const isActive =
    (groupBuy.status === "OPEN" || groupBuy.status === "REACHED") &&
    new Date() < groupBuy.endDate;

  const statusLabels: Record<string, { text: string; color: string }> = {
    OPEN: { text: "開團中", color: "bg-green-100 text-green-700" },
    REACHED: { text: "已成團", color: "bg-blue-100 text-blue-700" },
    CLOSED: { text: "已結束", color: "bg-gray-100 text-gray-600" },
    CANCELLED: { text: "已取消", color: "bg-red-100 text-red-600" },
  };

  const statusInfo = statusLabels[groupBuy.status] || statusLabels.OPEN;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2">
          {/* Product Image */}
          <div className="aspect-[16/9] bg-gray-100 rounded-xl overflow-hidden">
            {groupBuy.product.imageUrl ? (
              <img
                src={groupBuy.product.imageUrl}
                alt={groupBuy.product.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-400 text-6xl">
                🎲
              </div>
            )}
          </div>

          <div className="mt-6">
            <div className="flex items-center gap-3">
              <span
                className={`px-3 py-1 rounded-full text-sm font-medium ${statusInfo.color}`}
              >
                {statusInfo.text}
              </span>
              <span className="text-sm text-gray-500">
                {groupBuy.product.vendor.shopName}
              </span>
            </div>

            <h1 className="text-3xl font-bold text-gray-900 mt-3">
              {groupBuy.title}
            </h1>

            <div className="mt-4">
              <Link
                href={`/products/${groupBuy.product.id}`}
                className="text-indigo-600 hover:text-indigo-800 text-sm"
              >
                查看商品：{groupBuy.product.name} →
              </Link>
            </div>

            {groupBuy.description && (
              <div className="mt-6">
                <h3 className="font-medium text-gray-900">團購說明</h3>
                <p className="mt-2 text-gray-600 whitespace-pre-line">
                  {groupBuy.description}
                </p>
              </div>
            )}

            {/* Participants List */}
            <div className="mt-8">
              <h3 className="font-medium text-gray-900 mb-4">
                已跟團 ({groupBuy.participations.length} 人)
              </h3>
              {groupBuy.participations.length > 0 ? (
                <div className="space-y-3">
                  {groupBuy.participations.map((p: any) => (
                    <div
                      key={p.id}
                      className="flex items-center gap-3 p-3 bg-white rounded-lg border"
                    >
                      {p.user.image ? (
                        <img
                          src={p.user.image}
                          alt=""
                          className="w-8 h-8 rounded-full"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 text-sm">
                          {p.user.name?.[0] || "?"}
                        </div>
                      )}
                      <span className="text-sm text-gray-700">
                        {p.user.name || "匿名"}
                      </span>
                      <span className="text-xs text-gray-400 ml-auto">
                        {p.quantity} 份 ·{" "}
                        {formatDate(p.joinedAt)}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-400 text-sm">
                  還沒有人跟團，成為第一個吧！
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl border p-6 sticky top-24">
            <div className="text-center mb-4">
              <span className="text-3xl font-bold text-indigo-600">
                {formatPrice(groupBuy.groupPrice.toString())}
              </span>
              <p className="text-sm text-gray-400 mt-1">團購價</p>
            </div>

            <div className="mb-6">
              <GroupBuyProgress
                current={groupBuy.currentQuantity}
                min={groupBuy.minQuantity}
                max={groupBuy.maxQuantity}
              />
            </div>

            <div className="space-y-2 text-sm text-gray-600 mb-6">
              <div className="flex justify-between">
                <span>最低成團</span>
                <span className="font-medium">{groupBuy.minQuantity} 份</span>
              </div>
              {groupBuy.maxQuantity && (
                <div className="flex justify-between">
                  <span>團購上限</span>
                  <span className="font-medium">
                    {groupBuy.maxQuantity} 份
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span>截止日期</span>
                <span className="font-medium">
                  {formatDate(groupBuy.endDate)}
                </span>
              </div>
            </div>

            {isActive ? (
              <JoinGroupBuyForm groupBuyId={groupBuy.id} />
            ) : (
              <div className="text-center py-4 text-gray-400">
                此團購已結束
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-8">
        <Link
          href="/group-buys"
          className="text-indigo-600 hover:text-indigo-800"
        >
          ← 返回團購列表
        </Link>
      </div>
    </div>
  );
}
