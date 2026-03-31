import { prisma } from "@/lib/prisma";
import GroupBuyCard from "@/components/GroupBuyCard";

interface Props {
  searchParams: { status?: string; page?: string };
}

export default async function GroupBuysPage({ searchParams }: Props) {
  const status = searchParams.status || "active";
  const page = parseInt(searchParams.page || "1");
  const limit = 12;

  const where: Record<string, unknown> =
    status === "active"
      ? { status: { in: ["OPEN", "REACHED"] }, endDate: { gt: new Date() } }
      : status === "closed"
        ? { status: { in: ["CLOSED", "CANCELLED"] } }
        : {};

  const [groupBuys, total] = await Promise.all([
    prisma.groupBuy.findMany({
      where,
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
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.groupBuy.count({ where }),
  ]);

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">團購活動</h1>

      {/* Status Filter */}
      <div className="flex gap-2 mb-8">
        {[
          { key: "active", label: "進行中" },
          { key: "closed", label: "已結束" },
          { key: "all", label: "全部" },
        ].map((tab) => (
          <a
            key={tab.key}
            href={`/group-buys?status=${tab.key}`}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              status === tab.key
                ? "bg-indigo-600 text-white"
                : "bg-white border text-gray-600 hover:bg-gray-50"
            }`}
          >
            {tab.label}
          </a>
        ))}
      </div>

      {groupBuys.length > 0 ? (
        <>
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

          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-8">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <a
                  key={p}
                  href={`/group-buys?status=${status}&page=${p}`}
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
          <p className="text-xl">目前沒有團購活動</p>
        </div>
      )}
    </div>
  );
}
