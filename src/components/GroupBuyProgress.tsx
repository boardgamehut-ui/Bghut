interface GroupBuyProgressProps {
  current: number;
  min: number;
  max: number | null;
}

export default function GroupBuyProgress({
  current,
  min,
  max,
}: GroupBuyProgressProps) {
  const percentage = Math.min(Math.round((current / min) * 100), 100);
  const barColor =
    percentage >= 100
      ? "bg-green-500"
      : percentage >= 50
        ? "bg-yellow-500"
        : "bg-red-400";

  return (
    <div>
      <div className="flex justify-between text-xs text-gray-500 mb-1">
        <span>
          已跟團 {current} / {min} 份
          {max && ` (上限 ${max})`}
        </span>
        <span className="font-medium">{percentage}%</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div
          className={`h-2 rounded-full transition-all duration-500 ${barColor}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
