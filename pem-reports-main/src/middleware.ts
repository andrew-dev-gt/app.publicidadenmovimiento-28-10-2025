import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";
import { adminRoutes, roles, sellerRoutes } from "./constants";

const secret = new TextEncoder().encode(
  process.env.JWT_SECRET || "clave_secreta_de_desarrollo_insegura"
);

export async function middleware(request: NextRequest) {
  const cookie = await cookies();
  const token = cookie.get("session_token")?.value;

  const futurePath = request.nextUrl.pathname;

  if (!token) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  try {
    // get payload to verify user role and determine if the user is admin or seller
    const { payload } = await jwtVerify(token, secret);
    const userRole = payload.role as string;

    // Verificar acceso según rol
    if (
      adminRoutes.some((route) => futurePath.startsWith(route)) &&
      userRole !== roles[0].value // admin
    ) {
      return NextResponse.redirect(new URL("/dashboard/home", request.url));
    }
    if (
      sellerRoutes.some((route) => futurePath.startsWith(route)) &&
      userRole !== roles[1].value // seller
    ) {
      return NextResponse.redirect(new URL("/dashboard/home", request.url));
    }

    return NextResponse.next();
  } catch {
    // we don't caught any specific error, because all errors are related to invalid tokens
    const response = NextResponse.redirect(new URL("/", request.url));
    response.cookies.delete("session_token");
    return response;
  }
}

export const config = {
  matcher: ["/api/protected/:path*", "/dashboard/:path*"],
};
