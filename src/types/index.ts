import type { UserRole } from "@/generated/prisma/enums";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
      role: string;
    };
  }
}

export type { UserRole };

export interface ProductWithVendor {
  id: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  basePrice: string;
  minPlayers: number | null;
  maxPlayers: number | null;
  vendor: {
    id: string;
    shopName: string;
  };
}

export interface GroupBuyWithProduct {
  id: string;
  title: string;
  description: string | null;
  groupPrice: string;
  minQuantity: number;
  maxQuantity: number | null;
  currentQuantity: number;
  status: string;
  startDate: string;
  endDate: string;
  product: {
    id: string;
    name: string;
    imageUrl: string | null;
    vendor: {
      shopName: string;
    };
  };
  _count?: {
    participations: number;
  };
}
