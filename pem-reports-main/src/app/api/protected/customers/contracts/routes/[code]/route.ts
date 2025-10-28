// customer > contracts > routes by code
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  const code = (await params).code;
  try {
    // this is used in Reports (update or create)
    const route = await prisma.route.findUnique({
      where: {
        code: code,
      },
      include: {
        reports: true,
        contract: {
          select: {
            name: true,
            code: true,
            customerId: true,
            customer: {
              select: {
                name: true,
                code: true,
              },
            },
            startDate: true,
            endDate: true,
          },
        },
        user: {
          select: {
            name: true,
            lastname: true,
          },
        },
      },
    });

    if (!route) {
      return NextResponse.json({ message: "Route not found" }, { status: 404 });
    }

    return NextResponse.json(route);
  } catch (error) {
    console.error("Error fetching contract:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
