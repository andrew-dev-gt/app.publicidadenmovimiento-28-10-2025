// customer > contracts > routes > report
import { chunkArray } from "@/lib/chunkArrayImagesDelete";
import { s3Client } from "@/lib/digitalOceanSpaces.config";
import { prisma } from "@/lib/prisma";
import { NextResponse, type NextRequest } from "next/server";
import { v4 as uuid } from "uuid";
import { DeleteObjectsCommand } from "@aws-sdk/client-s3";

export async function POST(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const routeCode = searchParams.get("routecode");

    if (!routeCode) {
      return NextResponse.json(
        { message: "Route code not found" },
        { status: 400 }
      );
    }
    const route = await prisma.route.findUnique({
      where: {
        code: routeCode,
      },
      select: {
        id: true,
        reports: true,
      },
    });

    if (!route) {
      return NextResponse.json({ message: "Route not found" }, { status: 404 });
    }

    // verify if route already has a report
    if (route.reports.length > 0) {
      return NextResponse.json(
        { message: "Route already has a report" },
        { status: 400 }
      );
    }

    const body = await request.json();
    const newReport = await prisma.report.create({
      data: {
        code: uuid(),
        name: body.name,
        routeId: route.id,
      },
    });

    return NextResponse.json(
      { message: "report successfully", reportCode: newReport.code }, // reportCode is to redirect to the report page in the client
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// This same API is used to get the report data in public reports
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
              },
            },
            company: true,
            contract: {
              select: {
                name: true,
                customer: {
                  select: {
                    name: true,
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

// function to delete a contract
// Constante para el tamaño máximo del lote
const MAX_BATCH_SIZE = 1000;
export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const reportcode = searchParams.get("reportcode");

  if (!reportcode) {
    return NextResponse.json(
      { error: "Report code not found" },
      { status: 400 }
    );
  }

  const report = await prisma.report.findUnique({
    where: { code: reportcode },
    select: { id: true, code: true },
  });

  if (!report) {
    return NextResponse.json({ error: "Contract not found" }, { status: 404 });
  }

  // ? Operacion para encontrar y eliminar las imagenes asociadas al contrato:
  // * Contract > Route > Report > DailyReport > Images

  const dailyReport = await prisma.dailyReport.findMany({
    where: {
      reportId: report.id,
    },
    select: {
      id: true,
      images: {
        select: {
          id: true,
          image_url: true,
        },
      },
    },
  });

  // Flatten the array of images from all daily reports into a single array
  type Image = { id: number; image_url: string }[];
  const images: Image = dailyReport.flatMap(
    (dailyreport) => dailyreport.images
  );

  if (!images) {
    return deleteReportByCode(reportcode);
  }

  // * If images, delete images from Digital Ocean Spaces
  if (images && images?.length > 0) {
    // Extraer las rutas (keys) de los objetos en DO Spaces
    const objectKeys = images.map((image: { image_url: string }) => {
      // Extraer la ruta relativa de la URL completa
      // Ejemplo: de "https://bucket.cdn.digitaloceanspaces.com/uploads/dailyreports/filename.jpg"
      // a "uploads/dailyreports/filename.jpg"
      const url = new URL(image.image_url);
      const pathParts = url.pathname.split("/");
      return pathParts.slice(1).join("/"); // Eliminar el primer slash y unir el resto
    });

    // Dividir las operaciones de eliminación en lotes si es necesario
    const batches = chunkArray(objectKeys, MAX_BATCH_SIZE);

    // Resultados acumulados
    // let totalDeleted = 0;
    // let totalErrors: { Key?: string; Code?: string; Message?: string }[] = [];

    // Procesar cada lote secuencialmente
    for (const batch of batches) {
      const deleteParams = {
        Bucket: process.env.DO_SPACES_BUCKET || "",
        Delete: {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          Objects: batch.map((key: any) => ({ Key: key })),
          Quiet: false, // Para obtener información detallada de la operación
        },
      };

      // const deleteResult =
      await s3Client.send(new DeleteObjectsCommand(deleteParams));
    }
  }

  return deleteReportByCode(reportcode);
}

// delete contract by code
async function deleteReportByCode(reportCode: string) {
  await prisma.report.delete({
    where: { code: reportCode },
  });

  // Devolver resultados
  return NextResponse.json(
    {
      message: "Proceso de eliminación completado",
      // imagesFoundInDB: images.length,
      // successfullyDeletedFromStorage: totalDeleted,
      // failedToDeleteFromStorage: totalErrors.length,
      // errors: totalErrors.length > 0 ? totalErrors : null,
      // batchesProcessed: batches.length,
    },
    { status: 200 }
  );
}
