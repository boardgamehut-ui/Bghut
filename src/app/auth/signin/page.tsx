"use client";

import { signIn } from "next-auth/react";

export default function SignInPage() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900">登入 BGHut</h1>
          <p className="mt-2 text-gray-600">
            使用社群帳號快速登入，開始享受桌遊團購
          </p>
        </div>

        <div className="space-y-4">
          <button
            onClick={() => signIn("facebook", { callbackUrl: "/" })}
            className="w-full flex items-center justify-center gap-3 bg-[#1877F2] text-white px-6 py-3 rounded-lg font-medium hover:bg-[#166FE5] transition"
          >
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
              <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
            </svg>
            使用 Facebook 登入
          </button>

          <button
            onClick={() => signIn("line", { callbackUrl: "/" })}
            className="w-full flex items-center justify-center gap-3 bg-[#06C755] text-white px-6 py-3 rounded-lg font-medium hover:bg-[#05B34C] transition"
          >
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
              <path d="M19.365 9.864c.018 0 .049-.002.087-.005.038-.004.059-.005.058-.005H21.1c.204 0 .37.166.37.37v.68c0 .203-.166.369-.37.369h-1.022v.539h1.022c.204 0 .37.166.37.37v.68c0 .203-.166.369-.37.369H19.16a.37.37 0 01-.37-.37v-2.628c0-.204.166-.37.37-.37h.205zM17.3 9.864c.204 0 .37.166.37.37v2.628a.37.37 0 01-.37.37h-.68a.37.37 0 01-.37-.37V10.234c0-.204.166-.37.37-.37h.68zm-3.402 0a.37.37 0 01.37.37v2.628a.37.37 0 01-.37.37h-.68a.37.37 0 01-.327-.197l-1.06-2.03v1.857a.37.37 0 01-.37.37h-.68a.37.37 0 01-.37-.37V10.234c0-.204.166-.37.37-.37h.68c.132 0 .254.07.32.184l1.068 1.936v-1.75c0-.204.166-.37.37-.37h.68zm-5.252 0c.204 0 .37.166.37.37v2.628a.37.37 0 01-.37.37h-.68a.37.37 0 01-.37-.37V10.234c0-.204.166-.37.37-.37h.68zM24 10.5C24 4.977 18.627.5 12 .5S0 4.977 0 10.5c0 4.953 4.393 9.1 10.325 9.879.402.087.95.266 1.088.61.125.313.082.802.04 1.118l-.176 1.053c-.054.313-.248 1.226 1.073.668 1.322-.558 7.13-4.2 9.73-7.19C23.394 15.127 24 12.918 24 10.5z" />
            </svg>
            使用 LINE 登入
          </button>
        </div>

        <p className="text-center text-sm text-gray-400">
          登入即表示您同意我們的服務條款與隱私政策
        </p>
      </div>
    </div>
  );
}
