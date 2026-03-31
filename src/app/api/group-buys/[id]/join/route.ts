import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "請先登入" }, { status: 401 });
  }

  const body = await req.json();
  const quantity = body.quantity || 1;

  if (quantity < 1) {
    return NextResponse.json({ error: "數量需大於 0" }, { status: 400 });
  }

  // Use a transaction for atomic update
  const result = await prisma.$transaction(async (tx: any) => {
    const groupBuy = await tx.groupBuy.findUnique({
      where: { id: params.id },
    });

    if (!groupBuy) {
      throw new Error("找不到此團購");
    }

    if (groupBuy.status === "CLOSED" || groupBuy.status === "CANCELLED") {
      throw new Error("此團購已結束");
    }

    if (new Date() > groupBuy.endDate) {
      throw new Error("此團購已過期");
    }

    // Check if user already joined
    const existing = await tx.groupBuyParticipation.findUnique({
      where: {
        groupBuyId_userId: {
          groupBuyId: params.id,
          userId: session.user.id,
        },
      },
    });

    const quantityDelta = existing ? quantity - existing.quantity : quantity;
    const newTotal = groupBuy.currentQuantity + quantityDelta;

    if (groupBuy.maxQuantity && newTotal > groupBuy.maxQuantity) {
      throw new Error("已超過團購上限");
    }

    // Upsert participation
    await tx.groupBuyParticipation.upsert({
      where: {
        groupBuyId_userId: {
          groupBuyId: params.id,
          userId: session.user.id,
        },
      },
      create: {
        groupBuyId: params.id,
        userId: session.user.id,
        quantity,
      },
      update: { quantity },
    });

    // Update group buy quantity and status
    let newStatus = groupBuy.status;
    if (newTotal >= groupBuy.minQuantity && groupBuy.status === "OPEN") {
      newStatus = "REACHED";
    }
    if (groupBuy.maxQuantity && newTotal >= groupBuy.maxQuantity) {
      newStatus = "CLOSED";
    }

    return tx.groupBuy.update({
      where: { id: params.id },
      data: {
        currentQuantity: newTotal,
        status: newStatus,
      },
      include: {
        product: {
          select: {
            name: true,
            imageUrl: true,
            vendor: { select: { shopName: true } },
          },
        },
        _count: { select: { participations: true } },
      },
    });
  });

  return NextResponse.json(result);
}
