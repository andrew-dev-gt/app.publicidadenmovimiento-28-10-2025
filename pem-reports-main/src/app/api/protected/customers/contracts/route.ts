// Customers > Contracts: Create, Get, Update
import { prisma } from "@/lib/prisma";
import { contractSchema } from "@/schemas/contract.schema";
import { NextResponse } from "next/server";
import { v4 as uuid } from "uuid";
import { z } from "zod";
import { DeleteObjectsCommand } from "@aws-sdk/client-s3";
import { chunkArray } from "@/lib/chunkArrayImagesDelete";
import { s3Client } from "@/lib/digitalOceanSpaces.config";

// Constante para el tamaño máximo del lote
const MAX_BATCH_SIZE = 1000;

// this create a new contract for a customer
export async function POST(request: Request) {
  const { searchParams } = new URL(request.url);
  const customerCode = searchParams.get("customerCode");

  try {
    // verify if the customer exists
    if (!customerCode) {
      return NextResponse.json(
        { error: "Customer code not found" },
        { status: 400 }
      );
    }
    const customer = await prisma.customer.findUnique({
      where: { code: customerCode },
      select: { id: true },
    });

    if (!customer) {
      return NextResponse.json(
        { error: "Customer not found" },
        { status: 404 }
      );
    }
    // Parse request body
    const body = await request.json();

    body.startDate = new Date(body.startDate);
    body.endDate = new Date(body.endDate);

    const validatedData = contractSchema.parse(body);
    await prisma.contract.create({
      data: {
        name: validatedData.name,
        code: uuid(),
        startDate: validatedData.startDate,
        endDate: validatedData.endDate,
        customerId: customer.id,
      },
    });

    return NextResponse.json(
      { message: "contract created successfully" },
      { status: 201 }
    );
  } catch (error: unknown) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid request data", details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// this get all contracts for a customer
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const customerCode = searchParams.get("customerCode");

    if (!customerCode) {
      return NextResponse.json(
        { error: "Customer code not found" },
        { status: 400 }
      );
    }

    const customer = await prisma.customer.findUnique({
      where: { code: customerCode },
      select: { id: true },
    });

    if (!customer) {
      return NextResponse.json(
        { error: "Customer not found" },
        { status: 404 }
      );
    }

    const contracts = await prisma.contract.findMany({
      where: { customerId: customer.id },
      select: {
        id: true,
        code: true,
        name: true,
        startDate: true,
        endDate: true,
        customerId: true,
        routes: true,
        active: true,
      },
      orderBy: {
        name: "asc", // 'asc' para ascendente (A-Z)
      },
    });

    return NextResponse.json(contracts);
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// function to update a contract
export async function PUT(request: Request) {
  const { searchParams } = new URL(request.url);
  const contractCode = searchParams.get("contractCode");

  try {
    // verify if the customer exists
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

    body.startDate = new Date(body.startDate);
    body.endDate = new Date(body.endDate);

    const validatedData = contractSchema.parse(body);

    await prisma.contract.update({
      where: { code: contractCode },
      data: {
        name: validatedData.name,
        startDate: validatedData.startDate,
        endDate: validatedData.endDate,
      },
    });

    return NextResponse.json(
      { message: "contract updated successfully" },
      { status: 200 }
    );
  } catch (error: unknown) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid request data", details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// Function to delete a contract
// type
type RouteWithImages = {
  id: number;
  reports: {
    dailyreport: {
      // id: number;
      images: { id: number; image_url: string }[];
    }[];
  }[];
} | null;
export async function DELETE(request: Request) {
  // try {
  const { searchParams } = new URL(request.url);
  const contractCode = searchParams.get("contractCode");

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
    return NextResponse.json({ error: "Contract not found" }, { status: 404 });
  }

  // ? Operacion para encontrar y eliminar las imagenes asociadas al contrato:
  // * Contract > Route > Report > DailyReport > Images

  const routes: RouteWithImages[] = await prisma.route.findMany({
    where: {
      contractId: contract.id,
    },
    select: {
      id: true,
      reports: {
        select: {
          dailyreport: {
            select: {
              // id: true,
              images: {
                select: {
                  id: true,
                  image_url: true,
                },
              },
            },
          },
        },
      },
    },
  });

  const images: { id: number; image_url: string }[] = [];
  if (routes.length > 0) {
    routes.forEach((route: RouteWithImages) => {
      if (route) {
        route.reports.forEach((report) => {
          report.dailyreport.forEach((dailyreport) => {
            images.push(...dailyreport.images);
          });
        });
      }
    });
  }

  if (!images) {
    return deleteContractByCode(contractCode);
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

      // Contar las eliminaciones exitosas
      // if (deleteResult.Deleted) {
      //   totalDeleted += deleteResult.Deleted.length;
      // }

      // // Registrar los errores
      // if (deleteResult.Errors && deleteResult.Errors.length > 0) {
      //   totalErrors = [...totalErrors, ...deleteResult.Errors];
      // }
    }
  }

  return deleteContractByCode(contractCode);
  // } catch {
  //   return NextResponse.json(
  //     { error: "Internal server error" },
  //     { status: 500 }
  //   );
  // }
}

// delete contract by code
async function deleteContractByCode(contractCode: string) {
  await prisma.contract.delete({
    where: { code: contractCode },
  });

  // Devolver resultados
  return NextResponse.json(
    {
      message: "Proceso de eliminación completado",
    },
    { status: 200 }
  );
}
