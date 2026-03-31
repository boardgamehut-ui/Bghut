import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  const { pathname } = req.nextUrl;

  // Protect vendor routes
  if (pathname.startsWith("/vendor")) {
    if (!req.auth) {
      return NextResponse.redirect(new URL("/auth/signin", req.url));
    }
    // Allow vendor registration for non-vendors
    if (
      pathname === "/vendor/register" &&
      req.auth.user?.role !== "VENDOR"
    ) {
      return NextResponse.next();
    }
    // Block other vendor routes for non-vendors (except registration)
    if (
      pathname !== "/vendor/register" &&
      req.auth.user?.role !== "VENDOR"
    ) {
      return NextResponse.redirect(new URL("/vendor/register", req.url));
    }
  }

  // Protect profile
  if (pathname.startsWith("/profile") && !req.auth) {
    return NextResponse.redirect(new URL("/auth/signin", req.url));
  }
});

export const config = {
  matcher: ["/vendor/:path*", "/profile/:path*"],
};
