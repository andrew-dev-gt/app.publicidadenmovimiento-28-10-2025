import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { roles } from "@/constants";

export async function GET() {
  try {
    const sellers = await prisma.user.findMany({
      where: {
        role: roles[1].label, // roles[1] = Vendedor
      },
      select: {
        id: true,
        name: true,
        lastname: true,
        email: true,
        phone: true,
        role: true,
        position: true,
        linkedin: true,
        status: true,
        routes: true,
      },
      orderBy: [
        {
          name: "asc",
        },
        {
          status: "desc",
        },
      ],
    });

    return NextResponse.json(sellers);
  } catch {
    return NextResponse.json(
      { error: "Error fetching sellers" },
      { status: 500 }
    );
  }
}
