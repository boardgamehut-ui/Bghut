import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPrice, formatDate } from "@/lib/utils";
import GroupBuyProgress from "@/components/GroupBuyProgress";

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/auth/signin");
  }

  const participations = await prisma.groupBuyParticipation.findMany({
    where: { userId: session.user.id },
    include: {
      groupBuy: {
        include: {
          product: {
            select: {
              name: true,
              imageUrl: true,
              vendor: { select: { shopName: true } },
            },
          },
        },
      },
    },
    orderBy: { joinedAt: "desc" },
  });

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
      {/* Profile Header */}
      <div className="flex items-center gap-4 mb-8">
        {session.user.image ? (
          <img
            src={session.user.image}
            alt=""
            className="w-16 h-16 rounded-full"
          />
        ) : (
          <div className="w-16 h-16 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 text-2xl font-bold">
            {session.user.name?.[0] || "?"}
          </div>
        )}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {session.user.name}
          </h1>
          <p className="text-gray-500">{session.user.email}</p>
          <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
            {session.user.role === "VENDOR" ? "賣家" : "買家"}
          </span>
        </div>
      </div>

      {/* Participations */}
      <h2 className="text-xl font-bold text-gray-900 mb-4">我的團購紀錄</h2>
      {participations.length > 0 ? (
        <div className="space-y-4">
          {participations.map((p: any) => (
            <Link
              key={p.id}
              href={`/group-buys/${p.groupBuy.id}`}
              className="block bg-white rounded-xl border p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex gap-4">
                <div className="w-20 h-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                  {p.groupBuy.product.imageUrl ? (
                    <img
                      src={p.groupBuy.product.imageUrl}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400 text-xl">
                      🎲
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">
                    {p.groupBuy.title}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {p.groupBuy.product.name} ·{" "}
                    {p.groupBuy.product.vendor.shopName}
                  </p>
                  <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                    <span>
                      {p.quantity} 份 ×{" "}
                      {formatPrice(p.groupBuy.groupPrice.toString())}
                    </span>
                    <span className="text-gray-400">
                      {formatDate(p.joinedAt)}
                    </span>
                  </div>
                  <div className="mt-2">
                    <GroupBuyProgress
                      current={p.groupBuy.currentQuantity}
                      min={p.groupBuy.minQuantity}
                      max={p.groupBuy.maxQuantity}
                    />
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 text-gray-400">
          <p>還沒有參加過任何團購</p>
          <Link
            href="/group-buys"
            className="mt-2 inline-block text-indigo-600"
          >
            瀏覽團購活動
          </Link>
        </div>
      )}
    </div>
  );
}
