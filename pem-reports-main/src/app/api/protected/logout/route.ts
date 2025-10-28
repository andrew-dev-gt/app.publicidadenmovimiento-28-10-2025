import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function POST() {
  try {
    const cookieStore = await cookies();

    const token = cookieStore.get("session_token")?.value;
    if (!token) {
      return NextResponse.json(
        { message: "Unauthorized" },
        {
          status: 401,
        }
      );
    }

    const response = NextResponse.json(
      { message: "Logged out successfully" },
      {
        status: 200,
      }
    );
    response.cookies.set("session_token", "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 0, // Elimina la cookie
      path: "/",
    });

    return response;
  } catch {
    return NextResponse.json(
      { message: "Error during logout" },
      { status: 500 }
    );
  }
}
