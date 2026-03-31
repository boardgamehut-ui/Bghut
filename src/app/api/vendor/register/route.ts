import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "請先登入" }, { status: 401 });
  }

  if (session.user.role === "VENDOR") {
    return NextResponse.json({ error: "您已是賣家" }, { status: 400 });
  }

  const body = await req.json();
  const { shopName, description, contactInfo } = body;

  if (!shopName) {
    return NextResponse.json({ error: "請填寫商店名稱" }, { status: 400 });
  }

  const vendor = await prisma.$transaction(async (tx: any) => {
    const newVendor = await tx.vendor.create({
      data: {
        userId: session.user.id,
        shopName,
        description: description || null,
        contactInfo: contactInfo || null,
      },
    });

    await tx.user.update({
      where: { id: session.user.id },
      data: { role: "VENDOR" },
    });

    return newVendor;
  });

  return NextResponse.json(vendor, { status: 201 });
}
