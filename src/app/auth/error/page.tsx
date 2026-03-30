"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function ErrorContent() {
  const searchParams = useSearchParams();
  const error = searchParams.get("error");

  const errorMessages: Record<string, string> = {
    Configuration: "伺服器設定有誤，請聯繫管理員",
    AccessDenied: "存取被拒絕，請確認您有權限",
    Verification: "驗證連結已過期或無效",
    Default: "登入時發生了錯誤，請再試一次",
  };

  const message = errorMessages[error || ""] || errorMessages.Default;

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-900">登入失敗</h1>
        <p className="mt-2 text-gray-600">{message}</p>
        <Link
          href="/auth/signin"
          className="mt-6 inline-block bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition"
        >
          重新登入
        </Link>
      </div>
    </div>
  );
}

export default function AuthErrorPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[80vh] flex items-center justify-center">
          <p>載入中...</p>
        </div>
      }
    >
      <ErrorContent />
    </Suspense>
  );
}
