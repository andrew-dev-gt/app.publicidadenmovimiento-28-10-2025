// lib/createSessionUser.ts - Crear una sesión de usuario
import { NextResponse } from "next/server";
import { SignJWT } from "jose";

type User = {
  id: number;
  email: string;
  role: string;
};

const secret = new TextEncoder().encode(
  process.env.JWT_SECRET || "clave_secreta_de_desarrollo_insegura"
);

export async function createUserSession(user: User) {
  const payload = { email: user.email, id: user.id, role: user.role };

  try {

    // * generate JWT session token
    const token = await new SignJWT(payload)
      .setProtectedHeader({ alg: "HS256" })
      .setExpirationTime("7d") // ("24h") // ? Expira en 1 semana
      .sign(secret);

    const response = NextResponse.json(
      { user, message: "Session created successfully" },
      { status: 201 }
    );

    response.cookies.set("session_token", token, {
      path: "/",
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      // maxAge: 1000 * 60 * 60 * 24, // ? Expira en 1 día
      expires: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7), // ? Expira en 1 semana
      sameSite: "lax",
    });

    return response;

  } catch (error) {
    console.log(error);
    return NextResponse.json(
      { message: "Error creating session" },
      {
        status: 500,
      }
    );
  }
}
