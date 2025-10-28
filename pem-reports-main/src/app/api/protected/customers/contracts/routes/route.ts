// Customer> Contract > Routes: Create, Get, Update
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { v4 as uuid } from "uuid";
// import { Route } from "@prisma/client"; // Route is route model but typed

export async function POST(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const contractCode = searchParams.get("contractcode");

    // verify if the contract exists
    if (!contractCode) {
      return NextResponse.json(
        { error: "Contract code not found" },
        { status: 400 }
      );
    }

    const contract = await prisma.contract.findUnique({
      where: { code: contractCode },
      select: { id: true },
    });

    if (!contract) {
      return NextResponse.json(
        { error: "Contract not found" },
        { status: 404 }
      );
    }

    const body = await request.json();
    await prisma.route.create({
      data: {
        name: body.name,
        code: uuid(),
        contractId: contract.id,
        userId: body.sellerId,
        company: body.company,
      },
    });

    return NextResponse.json(
      { message: "Route created successfully" },
      {
        status: 201,
      }
    );
  } catch {
    return NextResponse.json(
      { error: "Error creating route" },
      { status: 500 }
    );
  }
}

// function get to get all routes for a contract

// Tipo extendido para incluir las relaciones
type RouteWithRelations = {
  id: number;
  code: string;
  name: string;
  contract: {
    id: number;
    code: string;
    name: string;
  };
  user: {
    name: string;
    lastname: string;
  };
  company: unknown; // Mantén como any si no conoces su estructura
  contractId: number;
  reports: unknown[]; // Mantén como any[] si no conoces su estructura
  userId: number;
  createdAt: Date;
};

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const contractCode = searchParams.get("contractcode");

    if (!contractCode) {
      return NextResponse.json(
        { error: "Contract code not found" },
        { status: 400 }
      );
    }

    const contract = await prisma.contract.findUnique({
      where: { code: contractCode },
      select: { id: true },
    });

    if (!contract) {
      return NextResponse.json(
        { error: "Contract not found" },
        { status: 404 }
      );
    }

    const routes = await prisma.route.findMany({
      where: { contractId: contract.id },
      select: {
        id: true,
        code: true,
        name: true,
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
        user: {
          select: {
            name: true,
            lastname: true,
          },
        },
        company: true,
        contractId: true,
        reports: true,
        userId: true, // seller id
        createdAt: true,
      },
      orderBy: {
        name: "asc",
      },
    });

    // this format the routes to show the contract name and get it to put in the URL as a query param
    const formattedRoutes = routes.map(
      ({ contract, user, ...route }: RouteWithRelations) => ({
        ...route,
        contractName: contract.name,
        contractCode: contract.code,
        seller: user.name + " " + user.lastname,
      })
    );

    return NextResponse.json(formattedRoutes);
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// function to update a route
export async function PUT(request: Request) {
  const { searchParams } = new URL(request.url);
  const routeCode = searchParams.get("routecode");

  try {
    if (!routeCode) {
      return NextResponse.json(
        { error: "Route code not found" },
        { status: 404 }
      );
    }

    const route = await prisma.route.findUnique({
      where: {
        code: routeCode,
      },
      select: {
        id: true,
      },
    });
    if (!route) {
      return NextResponse.json({ error: "Route not found" }, { status: 404 });
    }

    const body = await request.json();
    await prisma.route.update({
      where: {
        id: route.id,
      },
      data: {
        name: body.name,
        userId: body.sellerId,
        company: body.company,
      },
    });

    return NextResponse.json({ message: "Route updated successfully" });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
