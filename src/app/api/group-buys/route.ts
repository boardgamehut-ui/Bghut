import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "12");

  const where: Record<string, unknown> = {};
  if (status) {
    where.status = status;
  }

  const [groupBuys, total] = await Promise.all([
    prisma.groupBuy.findMany({
      where,
      include: {
        product: {
          select: {
            id: true,
            name: true,
            imageUrl: true,
            vendor: { select: { shopName: true } },
          },
        },
        _count: { select: { participations: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.groupBuy.count({ where }),
  ]);

  return NextResponse.json({
    groupBuys,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "請先登入" }, { status: 401 });
  }
  if (session.user.role !== "VENDOR") {
    return NextResponse.json({ error: "僅限賣家" }, { status: 403 });
  }

  const body = await req.json();
  const {
    productId,
    title,
    description,
    groupPrice,
    minQuantity,
    maxQuantity,
    endDate,
  } = body;

  if (!productId || !title || !groupPrice || !minQuantity || !endDate) {
    return NextResponse.json({ error: "缺少必填欄位" }, { status: 400 });
  }

  // Verify the product belongs to this vendor
  const vendor = await prisma.vendor.findUnique({
    where: { userId: session.user.id },
  });
  if (!vendor) {
    return NextResponse.json({ error: "找不到賣家資料" }, { status: 404 });
  }

  const product = await prisma.product.findFirst({
    where: { id: productId, vendorId: vendor.id },
  });
  if (!product) {
    return NextResponse.json({ error: "找不到此商品" }, { status: 404 });
  }

  const groupBuy = await prisma.groupBuy.create({
    data: {
      productId,
      title,
      description: description || null,
      groupPrice,
      minQuantity,
      maxQuantity: maxQuantity || null,
      endDate: new Date(endDate),
    },
    include: {
      product: {
        select: {
          id: true,
          name: true,
          imageUrl: true,
          vendor: { select: { shopName: true } },
        },
      },
    },
  });

  return NextResponse.json(groupBuy, { status: 201 });
}
