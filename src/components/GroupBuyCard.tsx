import Link from "next/link";
import { formatPrice, formatDate, getGroupBuyProgress } from "@/lib/utils";
import GroupBuyProgress from "./GroupBuyProgress";

interface GroupBuyCardProps {
  id: string;
  title: string;
  groupPrice: string | number;
  minQuantity: number;
  maxQuantity: number | null;
  currentQuantity: number;
  status: string;
  endDate: string | Date;
  productName: string;
  productImage: string | null;
  vendorName: string;
}

export default function GroupBuyCard({
  id,
  title,
  groupPrice,
  minQuantity,
  maxQuantity,
  currentQuantity,
  status,
  endDate,
  productName,
  productImage,
  vendorName,
}: GroupBuyCardProps) {
  const progress = getGroupBuyProgress(currentQuantity, minQuantity);
  const isActive = status === "OPEN" || status === "REACHED";

  const statusLabels: Record<string, { text: string; color: string }> = {
    OPEN: { text: "開團中", color: "bg-green-100 text-green-700" },
    REACHED: { text: "已成團", color: "bg-blue-100 text-blue-700" },
    CLOSED: { text: "已結束", color: "bg-gray-100 text-gray-600" },
    CANCELLED: { text: "已取消", color: "bg-red-100 text-red-600" },
  };

  const statusInfo = statusLabels[status] || statusLabels.OPEN;

  return (
    <Link href={`/group-buys/${id}`} className="group">
      <div className="bg-white rounded-xl shadow-sm border overflow-hidden hover:shadow-md transition-shadow">
        <div className="aspect-[16/9] bg-gray-100 relative overflow-hidden">
          {productImage ? (
            <img
              src={productImage}
              alt={productName}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400 text-4xl">
              🎲
            </div>
          )}
          <span
            className={`absolute top-3 right-3 px-2 py-1 rounded-full text-xs font-medium ${statusInfo.color}`}
          >
            {statusInfo.text}
          </span>
        </div>
        <div className="p-4">
          <h3 className="font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors line-clamp-1">
            {title}
          </h3>
          <p className="text-sm text-gray-500 mt-1">
            {productName} · {vendorName}
          </p>

          <div className="mt-3">
            <GroupBuyProgress
              current={currentQuantity}
              min={minQuantity}
              max={maxQuantity}
            />
          </div>

          <div className="flex items-center justify-between mt-3">
            <span className="text-lg font-bold text-indigo-600">
              {formatPrice(groupPrice)}
            </span>
            {isActive && (
              <span className="text-xs text-gray-400">
                截止 {formatDate(endDate)}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
