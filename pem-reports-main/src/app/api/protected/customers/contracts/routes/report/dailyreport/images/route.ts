// app/api/images/route.ts
import { NextResponse } from "next/server";
import { S3Client } from "@aws-sdk/client-s3";
import path from "path";
import { v4 as uuidv4 } from "uuid";
import { prisma } from "@/lib/prisma";
import { Upload } from "@aws-sdk/lib-storage";

// Configuración de Digital Ocean Spaces
const REGION = "sfo2"; // San Francisco 2
const s3Client = new S3Client({
  region: REGION, // Por ejemplo: nyc3, ams3, sgp1, etc.
  endpoint: `https://${process.env.DO_SPACES_ENDPOINT}`,
  credentials: {
    accessKeyId: process.env.DO_SPACES_KEY || "",
    secretAccessKey: process.env.DO_SPACES_SECRET || "",
  },
});

export async function POST(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const dailyreportcode = searchParams.get("dailyreportcode");

    if (!dailyreportcode) {
      return NextResponse.json(
        { message: "Daily report code not found" },
        { status: 400 }
      );
    }

    const dailyreport = await prisma.dailyReport.findUnique({
      where: {
        code: dailyreportcode,
      },
      select: {
        id: true,
        reportId: true,
      },
    });

    if (!dailyreport) {
      return NextResponse.json(
        { message: "Daily report not found" },
        { status: 404 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json(
        { error: "No se proporcionó ningún archivo." },
        { status: 400 }
      );
    }

    // make the image path (customername/contractname/routename_reportename_date_uuid.extension)
    const report = await prisma.report.findUnique({
      where: {
        id: dailyreport.reportId,
      },
      select: {
        routeId: true,
        name: true,
      },
    });
    let route = null;
    if (report) {
      route = await prisma.route.findUnique({
        where: {
          id: report.routeId,
        },
        select: {
          name: true,
          contractId: true,
        },
      });
    }
    let contract = null;
    if (route) {
      contract = await prisma.contract.findUnique({
        where: {
          id: route.contractId,
        },
        select: {
          name: true,
          customerId: true,
        },
      });
    }
    let customer = null;
    if (contract) {
      customer = await prisma.customer.findUnique({
        where: {
          id: contract.customerId,
        },
        select: {
          name: true,
        },
      });
    }

    // Obtener la extensión basada en el tipo MIME
    const getExtensionFromMimeType = (mimeType: string) => {
      const mimeToExt: { [key: string]: string } = {
        "image/jpeg": ".jpg",
        "image/png": ".png",
        "image/gif": ".gif",
        "image/webp": ".webp",
      };
      return mimeToExt[mimeType] || "";
    };

    // path: customername/contractname/
    const customer_contract_path = `${customer?.name}/${contract?.name}/`
      .toLowerCase()
      .replace(/ /g, "");
    // Generar nombre único para la imagen
    // routename_reportename_
    const route_report_name = `report-${route?.name}_${report?.name}_`
      .toLowerCase()
      .replace(/ /g, "");

    const date = new Date().toISOString().split("T")[0].replace(/-/g, "");
    const uniqueId = uuidv4();
    const extension =
      getExtensionFromMimeType(file.type) || path.extname(file.name);
    const newFilename = `${date}_${uniqueId}${extension}`;

    // Convertir el archivo a un buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Configurar la ruta en Digital Ocean Spaces
    // Puedes organizar tus archivos en carpetas, por ejemplo por fecha o tipo
    const filePath = `uploads/dailyreports/${customer_contract_path}${route_report_name}${newFilename}`;
    // const filePath = `${newFilename}`;

    // Subir el archivo a Digital Ocean Spaces
    const upload = new Upload({
      client: s3Client,
      params: {
        Bucket: process.env.DO_SPACES_BUCKET || "",
        Key: filePath,
        Body: buffer,
        ContentType: file.type,
        ACL: "public-read", // Hacer la imagen accesible públicamente
      },
    });

    await upload.done();

    // Construir la URL completa de la imagen
    const imageUrl = `https://${process.env.DO_SPACES_BUCKET}.${process.env.DO_SPACES_CDN_ENDPOINT}/${filePath}`;

    // Guardar la información en la base de datos
    await prisma.images.create({
      data: {
        name: newFilename,
        image_url: imageUrl,
        dailyreportId: dailyreport.id,
      },
    });

    // Retornar la respuesta con la información de la imagen
    return NextResponse.json(
      {
        message: "Imagen subida correctamente",
        imageUrl: imageUrl,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error al subir la imagen try-catch:", error);
    return NextResponse.json(
      { error: "Ocurrió un error al subir la imagen." },
      { status: 500 }
    );
  } finally {
    // Cerrar la conexión de Prisma
    await prisma.$disconnect();
  }
}
