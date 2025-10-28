import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function PATCH(req: Request) {
  try {
    const { newName, reportId } = await req.json();

    await prisma.report.update({
      where: { id: Number(reportId) },
      data: {
        name: newName,
      },
    });

    return NextResponse.json(
      { message: "Report name updated successfully" },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
