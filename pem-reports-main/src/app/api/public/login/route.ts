import { NextRequest, NextResponse } from "next/server";
import { verifyUser } from "@/lib/verifyUser";
import { createUserSession } from "@/lib/createUserSession";

export async function POST(req: NextRequest) {
  const { email, password } = await req.json();

  if (!email || !password) {
    return NextResponse.json(
      { message: "Email and password are required please try again" },
      {
        status: 400,
      }
    );
  }

  // Verify user in database
  const verifyUserResp = await verifyUser(email, password);

  if (!verifyUserResp.success || !verifyUserResp.user) {
    return NextResponse.json(
      { message: verifyUserResp.message, success: verifyUserResp.success },
      { status: verifyUserResp.status }
    );
  }

  return await createUserSession(verifyUserResp.user); // return {message: "Session created successfully", user}
}
