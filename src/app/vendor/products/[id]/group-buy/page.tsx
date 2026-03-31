"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";

export default function CreateGroupBuyPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const params = useParams();
  const productId = params.id as string;

  const [form, setForm] = useState({
    title: "",
    description: "",
    groupPrice: "",
    minQuantity: "",
    maxQuantity: "",
    endDate: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!session || session.user.role !== "VENDOR") {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <p className="text-gray-600">僅限賣家使用此頁面</p>
      </div>
    );
  }

  function updateField(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title || !form.groupPrice || !form.minQuantity || !form.endDate) {
      setError("請填寫所有必填欄位");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/group-buys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          title: form.title,
          description: form.description || null,
          groupPrice: parseFloat(form.groupPrice),
          minQuantity: parseInt(form.minQuantity),
          maxQuantity: form.maxQuantity ? parseInt(form.maxQuantity) : null,
          endDate: form.endDate,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "建立失敗");
      }

      const groupBuy = await res.json();
      router.push(`/group-buys/${groupBuy.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "建立失敗");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-12">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">建立團購活動</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            團購標題 *
          </label>
          <input
            type="text"
            value={form.title}
            onChange={(e) => updateField("title", e.target.value)}
            placeholder="例如：卡坦島 3 月團購"
            className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            團購說明
          </label>
          <textarea
            value={form.description}
            onChange={(e) => updateField("description", e.target.value)}
            rows={4}
            placeholder="團購詳細說明、出貨方式等..."
            className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            團購價 (NT$) *
          </label>
          <input
            type="number"
            min="0"
            step="1"
            value={form.groupPrice}
            onChange={(e) => updateField("groupPrice", e.target.value)}
            placeholder="890"
            className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              最低成團數量 *
            </label>
            <input
              type="number"
              min="1"
              value={form.minQuantity}
              onChange={(e) => updateField("minQuantity", e.target.value)}
              placeholder="10"
              className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              團購上限
            </label>
            <input
              type="number"
              min="1"
              value={form.maxQuantity}
              onChange={(e) => updateField("maxQuantity", e.target.value)}
              placeholder="50"
              className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            截止日期 *
          </label>
          <input
            type="date"
            value={form.endDate}
            onChange={(e) => updateField("endDate", e.target.value)}
            className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {error && <p className="text-sm text-red-500">{error}</p>}

        <div className="flex gap-4">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-indigo-600 text-white py-3 rounded-lg font-medium hover:bg-indigo-700 transition disabled:opacity-50"
          >
            {loading ? "處理中..." : "建立團購"}
          </button>
          <Link
            href="/vendor/dashboard"
            className="px-6 py-3 border rounded-lg text-gray-600 hover:bg-gray-50 transition"
          >
            取消
          </Link>
        </div>
      </form>
    </div>
  );
}
