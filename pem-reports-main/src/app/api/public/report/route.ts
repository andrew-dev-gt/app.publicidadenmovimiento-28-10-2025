import { prisma } from "@/lib/prisma";
import { NextResponse, type NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const reportCode = searchParams.get("reportcode");

    if (!reportCode) {
      return NextResponse.json(
        { message: "Report code not found" },
        { status: 400 }
      );
    }

    // customer > contracts > routes > report
    // report > route > contract > customer
    const report = await prisma.report.findUnique({
      where: {
        code: reportCode,
      },
      include: {
        route: {
          select: {
            name: true,
            user: {
              select: {
                name: true,
                lastname: true,
                email: true,
                phone: true,
                linkedin: true,
                position: true,
              },
            },
            company: true,
            contract: {
              select: {
                name: true,
                customer: {
                  select: {
                    name: true,
                    logo_url: true,
                  },
                },
              },
            },
          },
        },
        dailyreport: {
          include: {
            images: true,
          },
        },
      },
    });

    if (!report) {
      return NextResponse.json(
        { message: "Report not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(report);
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
