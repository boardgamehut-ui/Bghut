"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function NewProductPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    description: "",
    imageUrl: "",
    basePrice: "",
    minPlayers: "",
    maxPlayers: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!session || session.user.role !== "VENDOR") {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <p className="text-gray-600">僅限賣家使用此頁面</p>
        <Link href="/vendor/register" className="text-indigo-600 mt-2 inline-block">
          申請成為賣家
        </Link>
      </div>
    );
  }

  function updateField(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name || !form.basePrice) {
      setError("請填寫商品名稱和價格");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          description: form.description || null,
          imageUrl: form.imageUrl || null,
          basePrice: parseFloat(form.basePrice),
          minPlayers: form.minPlayers ? parseInt(form.minPlayers) : null,
          maxPlayers: form.maxPlayers ? parseInt(form.maxPlayers) : null,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "新增失敗");
      }

      router.push("/vendor/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "新增失敗");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-12">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">新增商品</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            商品名稱 *
          </label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => updateField("name", e.target.value)}
            placeholder="例如：卡坦島"
            className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            商品描述
          </label>
          <textarea
            value={form.description}
            onChange={(e) => updateField("description", e.target.value)}
            rows={4}
            placeholder="描述這款桌遊的玩法和特色..."
            className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            商品圖片網址
          </label>
          <input
            type="url"
            value={form.imageUrl}
            onChange={(e) => updateField("imageUrl", e.target.value)}
            placeholder="https://..."
            className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            原價 (NT$) *
          </label>
          <input
            type="number"
            min="0"
            step="1"
            value={form.basePrice}
            onChange={(e) => updateField("basePrice", e.target.value)}
            placeholder="1200"
            className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              最少人數
            </label>
            <input
              type="number"
              min="1"
              value={form.minPlayers}
              onChange={(e) => updateField("minPlayers", e.target.value)}
              placeholder="2"
              className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              最多人數
            </label>
            <input
              type="number"
              min="1"
              value={form.maxPlayers}
              onChange={(e) => updateField("maxPlayers", e.target.value)}
              placeholder="6"
              className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        {error && <p className="text-sm text-red-500">{error}</p>}

        <div className="flex gap-4">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-indigo-600 text-white py-3 rounded-lg font-medium hover:bg-indigo-700 transition disabled:opacity-50"
          >
            {loading ? "處理中..." : "新增商品"}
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
