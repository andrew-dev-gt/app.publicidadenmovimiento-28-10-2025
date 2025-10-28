// * Customers
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";
import { v4 as uuid } from "uuid";
import { prisma } from "@/lib/prisma";

import { S3Client } from "@aws-sdk/client-s3";
import path from "path";
import { v4 as uuidv4 } from "uuid";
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

export async function POST(request: NextRequest) {
  try {
    // No podemos usar request.json() y request.formData() en la misma petición
    // Vamos a usar solo formData y extraer los datos JSON de ahí
    const formData = await request.formData();
    const logo = formData.get("logo") as File;

    // Extraer los datos del cliente de formData
    const customerData = {
      name: formData.get("name")?.toString() || "",
      representative: formData.get("representative")?.toString() || "",
      email: formData.get("email")?.toString() || "",
      phone: formData.get("phone")?.toString() || "",
      address: formData.get("address")?.toString() || "",
      city: formData.get("city")?.toString() || "",
    };

    // Validar los datos del cliente
    // const validatedData = customerSchema.parse(customerData);

    const email = customerData.email?.toString();
    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    const existingCustomer = await prisma.customer.findUnique({
      where: { email },
    });

    if (existingCustomer) {
      return NextResponse.json(
        { error: "Email already exists" },
        { status: 409 }
      );
    }

    // Create new customer
    const code = uuid();

    if (!logo) {
      return NextResponse.json(
        { error: "No se proporcionó ningún archivo de logo." },
        { status: 400 }
      );
    }

    // El resto de tu código para manejar la imagen...
    const getExtensionFromMimeType = (mimeType: string) => {
      const mimeToExt: { [key: string]: string } = {
        "image/jpeg": ".jpg",
        "image/png": ".png",
        "image/gif": ".gif",
        "image/webp": ".webp",
      };
      return mimeToExt[mimeType] || "";
    };

    const date = new Date().toISOString().split("T")[0].replace(/-/g, "");
    const uniqueId = uuidv4();
    const extension =
      getExtensionFromMimeType(logo.type) || path.extname(logo.name);
    const newFilename = `${date}_${uniqueId}${extension}`;

    const arrayBuffer = await logo.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const filePath = `uploads/customers-logo/${newFilename}`;

    const upload = new Upload({
      client: s3Client,
      params: {
        Bucket: process.env.DO_SPACES_BUCKET || "",
        Key: filePath,
        Body: buffer,
        ContentType: logo.type,
        ACL: "public-read",
      },
    });

    await upload.done();

    const logo_url = `https://${process.env.DO_SPACES_BUCKET}.${process.env.DO_SPACES_CDN_ENDPOINT}/${filePath}`;

    await prisma.customer.create({
      data: { ...customerData, code, logo_url },
    });

    return NextResponse.json(
      { message: "User created successfully" },
      { status: 201 }
    );
  } catch (error: unknown) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid input data", details: error.errors },
        { status: 400 }
      );
    } else if (error instanceof Error) {
      return NextResponse.json(
        { error: "Internal server error", details: error.message },
        { status: 500 }
      );
    } else {
      return NextResponse.json(
        {
          error: "Internal server error",
          details: "An unknown error occurred",
        },
        { status: 500 }
      );
    }
  }
}

export async function GET() {
  try {
    const customers = await prisma.customer.findMany({
      select: {
        id: true,
        code: true,
        name: true,
        representative: true,
        email: true,
        phone: true,
        address: true,
        city: true,
        active: true,
        contracts: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: {
        name: "asc",
      },
    });
    return NextResponse.json(customers);
  } catch (error) {
    console.error("Error fetching customers:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();

    // const validatedData = customerSchema.parse(body);
    const { name, representative, email, phone, address, city } = body;

    await prisma.customer.update({
      where: {
        email: email,
      },
      data: {
        name: name,
        representative: representative,
        email: email,
        phone: phone,
        address: address,
        city: city,
      },
    });

    // {
    //   ...(name && { name }),
    //   ...(representative && { representative }),
    //   ...(email && { email }),
    //   ...(phone && { phone }),
    //   ...(address && { address }),
    //   ...(city && { city }),
    // },

    return NextResponse.json(
      { message: "Customer updated successfully" },
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid input data", details: error.errors },
        { status: 400 }
      );
    }
    console.error("Error updating user:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
