// En /app/api/image-proxy/route.ts
import { NextRequest, NextResponse } from "next/server";
import axios from "axios";

export async function GET(request: NextRequest) {
  // Obtener la URL de la imagen desde los parámetros de la URL
  const url = new URL(request.url);
  const imageUrl = url.searchParams.get("url");

  if (!imageUrl) {
    return NextResponse.json(
      { error: "URL parameter is required" },
      { status: 400 }
    );
  }

  try {
    const response = await axios.get(imageUrl, {
      responseType: "arraybuffer",
    });

    // Obtener el tipo de contenido de la respuesta
    const contentType = response.headers["content-type"];

    // Crear y devolver una respuesta con los datos de la imagen
    return new NextResponse(response.data, {
      headers: {
        "Content-Type": contentType,
      },
    });
  } catch (error) {
    console.error("Error proxying image:", error);
    return NextResponse.json(
      { error: "Failed to proxy image" },
      { status: 500 }
    );
  }
}
