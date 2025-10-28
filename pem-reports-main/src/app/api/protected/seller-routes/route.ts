import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export type RouteType = {
  id: number;
  code: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
  reports: {
    name: string | null;
    id: number;
    createdAt: Date;
    updatedAt: Date;
    code: string;
    routeId: number;
  }[];
  contract: {
    id: number;
    code: string;
    name: string;
    customer: {
      name: string;
    };
  };
  user: {
    id: number;
    code: string;
    name: string;
    lastname: string;
    email: string;
  };
};

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const sellerId = searchParams.get("sellerId"); // sellerId = userId

    if (!sellerId) {
      return NextResponse.json(
        { error: "Seller ID is required" },
        { status: 400 }
      );
    }

    // look for the seller in the database
    const user = await prisma.user.findUnique({
      where: {
        id: Number(sellerId),
      },
      select: {
        id: true,
      },
    });

    if (!user) {
      return NextResponse.json({ error: "Seller not found" }, { status: 404 });
    }

    const routes = await prisma.route.findMany({
      where: {
        userId: user.id,
      },
      select: {
        id: true,
        code: true,
        name: true,
        createdAt: true,
        updatedAt: true,
        reports: true,
        user: {
          select: {
            id: true,
            code: true,
            name: true,
            lastname: true,
            email: true,
          },
        },
        contract: {
          select: {
            id: true,
            code: true,
            name: true,
            customer: {
              select: {
                name: true,
              },
            },
          },
        },
      },
      orderBy: {
        name: "asc",
      },
    });

    // crear con la estructura routesArray (se usa en routesColumns - sellers)
    const formattedRoutes = routes.map((route: RouteType) => ({
      id: route.id,
      code: route.code,
      name: route.name,
      createdAt: route.createdAt,
      updatedAt: route.updatedAt,
      reports: route.reports,
      contractName: route.contract.name,
      contractCode: route.contract.code,
      customerName: route.contract.customer.name,
      user: route.user,
    }));

    return NextResponse.json(formattedRoutes);
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch seller routes" },
      { status: 500 }
    );
  }
}
