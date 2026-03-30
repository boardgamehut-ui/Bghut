"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function VendorRegisterPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [shopName, setShopName] = useState("");
  const [description, setDescription] = useState("");
  const [contactInfo, setContactInfo] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!session) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold">成為賣家</h1>
        <p className="mt-2 text-gray-600">請先登入後再申請成為賣家</p>
        <Link
          href="/auth/signin"
          className="mt-4 inline-block bg-indigo-600 text-white px-6 py-2 rounded-lg"
        >
          前往登入
        </Link>
      </div>
    );
  }

  if (session.user.role === "VENDOR") {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold">您已是賣家</h1>
        <Link
          href="/vendor/dashboard"
          className="mt-4 inline-block bg-indigo-600 text-white px-6 py-2 rounded-lg"
        >
          前往賣家中心
        </Link>
      </div>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!shopName.trim()) {
      setError("請填寫商店名稱");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/vendor/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ shopName, description, contactInfo }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "註冊失敗");
      }

      router.push("/vendor/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "註冊失敗");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-12">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">申請成為賣家</h1>
      <p className="text-gray-600 mb-8">
        填寫以下資料，即可在 BGHut 上架商品和建立團購活動
      </p>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            商店名稱 *
          </label>
          <input
            type="text"
            value={shopName}
            onChange={(e) => setShopName(e.target.value)}
            placeholder="例如：桌遊天堂"
            className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            商店介紹
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            placeholder="介紹你的商店和主要販售的桌遊類型..."
            className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            聯絡方式
          </label>
          <input
            type="text"
            value={contactInfo}
            onChange={(e) => setContactInfo(e.target.value)}
            placeholder="LINE ID、Email 或電話"
            className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {error && <p className="text-sm text-red-500">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-indigo-600 text-white py-3 rounded-lg font-medium hover:bg-indigo-700 transition disabled:opacity-50"
        >
          {loading ? "處理中..." : "提交申請"}
        </button>
      </form>
    </div>
  );
}
