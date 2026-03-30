"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useState } from "react";

export default function Navbar() {
  const { data: session } = useSession();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav className="bg-white shadow-sm border-b sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center space-x-8">
            <Link href="/" className="text-2xl font-bold text-indigo-600">
              BGHut 桌遊團購
            </Link>
            <div className="hidden md:flex space-x-6">
              <Link
                href="/products"
                className="text-gray-600 hover:text-indigo-600 transition"
              >
                商品目錄
              </Link>
              <Link
                href="/group-buys"
                className="text-gray-600 hover:text-indigo-600 transition"
              >
                團購活動
              </Link>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {session ? (
              <>
                {session.user.role === "VENDOR" && (
                  <Link
                    href="/vendor/dashboard"
                    className="hidden md:inline-block text-gray-600 hover:text-indigo-600 transition"
                  >
                    賣家中心
                  </Link>
                )}
                {session.user.role === "BUYER" && (
                  <Link
                    href="/vendor/register"
                    className="hidden md:inline-block text-sm text-indigo-600 hover:text-indigo-800 transition"
                  >
                    成為賣家
                  </Link>
                )}
                <Link
                  href="/profile"
                  className="flex items-center space-x-2 text-gray-600 hover:text-indigo-600"
                >
                  {session.user.image && (
                    <img
                      src={session.user.image}
                      alt=""
                      className="w-8 h-8 rounded-full"
                    />
                  )}
                  <span className="hidden md:inline text-sm">
                    {session.user.name}
                  </span>
                </Link>
                <button
                  onClick={() => signOut()}
                  className="text-sm text-gray-500 hover:text-red-500 transition"
                >
                  登出
                </button>
              </>
            ) : (
              <Link
                href="/auth/signin"
                className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-indigo-700 transition"
              >
                登入
              </Link>
            )}

            {/* Mobile menu button */}
            <button
              className="md:hidden p-2"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                {menuOpen ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden pb-4 space-y-2">
            <Link
              href="/products"
              className="block px-3 py-2 text-gray-600 hover:bg-gray-50 rounded"
            >
              商品目錄
            </Link>
            <Link
              href="/group-buys"
              className="block px-3 py-2 text-gray-600 hover:bg-gray-50 rounded"
            >
              團購活動
            </Link>
            {session?.user.role === "VENDOR" && (
              <Link
                href="/vendor/dashboard"
                className="block px-3 py-2 text-gray-600 hover:bg-gray-50 rounded"
              >
                賣家中心
              </Link>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
