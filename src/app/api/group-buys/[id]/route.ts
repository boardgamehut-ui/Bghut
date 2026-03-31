import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const groupBuy = await prisma.groupBuy.findUnique({
    where: { id: params.id },
    include: {
      product: {
        include: {
          vendor: { select: { id: true, shopName: true, description: true } },
        },
      },
      participations: {
        include: {
          user: { select: { id: true, name: true, image: true } },
        },
        orderBy: { joinedAt: "asc" },
      },
      _count: { select: { participations: true } },
    },
  });

  if (!groupBuy) {
    return NextResponse.json({ error: "找不到此團購" }, { status: 404 });
  }

  return NextResponse.json(groupBuy);
}
