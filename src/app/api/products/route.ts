import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const search = searchParams.get("search") || "";
  const vendorId = searchParams.get("vendorId");
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "12");

  const where: Record<string, unknown> = {};
  if (search) {
    where.name = { contains: search, mode: "insensitive" };
  }
  if (vendorId) {
    where.vendorId = vendorId;
  }

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: {
        vendor: { select: { id: true, shopName: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.product.count({ where }),
  ]);

  return NextResponse.json({
    products,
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
  const { name, description, imageUrl, basePrice, minPlayers, maxPlayers } =
    body;

  if (!name || basePrice === undefined) {
    return NextResponse.json({ error: "缺少必填欄位" }, { status: 400 });
  }

  const vendor = await prisma.vendor.findUnique({
    where: { userId: session.user.id },
  });
  if (!vendor) {
    return NextResponse.json({ error: "找不到賣家資料" }, { status: 404 });
  }

  const product = await prisma.product.create({
    data: {
      vendorId: vendor.id,
      name,
      description: description || null,
      imageUrl: imageUrl || null,
      basePrice,
      minPlayers: minPlayers || null,
      maxPlayers: maxPlayers || null,
    },
    include: { vendor: { select: { id: true, shopName: true } } },
  });

  return NextResponse.json(product, { status: 201 });
}
