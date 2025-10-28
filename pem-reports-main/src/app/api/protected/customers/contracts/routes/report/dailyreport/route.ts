import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { v4 as uuid } from "uuid";

export async function POST(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const reportcode = searchParams.get("reportcode");

    if (!reportcode) {
      return NextResponse.json(
        { message: "Report code not found" },
        { status: 400 }
      );
    }

    // Verify if report exists
    const report = await prisma.report.findUnique({
      where: {
        code: reportcode,
      },
    });

    if (!report) {
      return NextResponse.json(
        {
          message: "Report not found",
        },
        { status: 404 }
      );
    }

    const body = await request.json();

    // Verify if report is already has a daily report for the date (don't repeat updates for the same date)
    const alreadyDailyreport = await prisma.dailyReport.findFirst({
      where: {
        date: body.updated_at,
        reportId: report.id,
      },
    });

    if (alreadyDailyreport) {
      return NextResponse.json(
        {
          message: "Daily report already exists",
        },
        { status: 409 }
      );
    }

    // create dailyreport
    const dailyreport = await prisma.dailyReport.create({
      data: {
        code: uuid(),
        stats_persons: Number(body.persons),
        stats_motorcycles: Number(body.motorcycles),
        stats_cars: Number(body.cars),
        location: body.location,
        date: body.updated_at,
        reportId: report.id,
      },
    });

    return NextResponse.json(
      {
        message: "Daily report created successfully",
        dailyreport,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating daily report:", error);
    return NextResponse.json(
      {
        message: "Error creating daily report",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
