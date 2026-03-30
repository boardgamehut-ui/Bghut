import Link from "next/link";
import { formatPrice } from "@/lib/utils";

interface ProductCardProps {
  id: string;
  name: string;
  imageUrl: string | null;
  basePrice: string | number;
  minPlayers: number | null;
  maxPlayers: number | null;
  vendorName: string;
}

export default function ProductCard({
  id,
  name,
  imageUrl,
  basePrice,
  minPlayers,
  maxPlayers,
  vendorName,
}: ProductCardProps) {
  const playerRange =
    minPlayers && maxPlayers
      ? `${minPlayers}-${maxPlayers} 人`
      : minPlayers
        ? `${minPlayers}+ 人`
        : null;

  return (
    <Link href={`/products/${id}`} className="group">
      <div className="bg-white rounded-xl shadow-sm border overflow-hidden hover:shadow-md transition-shadow">
        <div className="aspect-[4/3] bg-gray-100 relative overflow-hidden">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400">
              <svg
                className="w-16 h-16"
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
        <div className="p-4">
          <h3 className="font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors line-clamp-2">
            {name}
          </h3>
          <p className="text-sm text-gray-500 mt-1">{vendorName}</p>
          <div className="flex items-center justify-between mt-3">
            <span className="text-lg font-bold text-indigo-600">
              {formatPrice(basePrice)}
            </span>
            {playerRange && (
              <span className="text-xs text-gray-400 bg-gray-50 px-2 py-1 rounded-full">
                {playerRange}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
