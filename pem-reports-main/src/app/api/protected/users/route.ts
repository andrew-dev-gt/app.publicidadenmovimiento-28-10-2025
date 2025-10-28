// * Users: Create (POST) and List (GET) users

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";
import { v4 as uuid } from "uuid";
import bcrypt from "bcryptjs";
import { usersSchema } from "@/schemas/users.schema";
import { defaultPassword } from "@/constants";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate input data
    const validatedData = usersSchema.parse(body);

    // Check if email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: validatedData.email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "Email already exists" },
        { status: 409 }
      );
    }

    // Create new user
    const code = uuid();
    const hashedPassword = await bcrypt.hash(defaultPassword, 10);
    const userData = { ...validatedData, code, password: hashedPassword };

    const newUser = await prisma.user.create({
      data: userData,
    });

    return NextResponse.json(
      { message: "User created successfully", user: newUser },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid input data", details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        lastname: true,
        email: true,
        phone: true,
        role: true,
        position: true,
        linkedin: true,
        status: true,
      },
      orderBy: {
        name: "asc",
      },
    });
    return NextResponse.json(users);
  } catch (error) {
    console.error("Error fetching users:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();

    const validatedData = usersSchema.parse(body);
    const {
      name,
      lastname,
      password,
      phone,
      position,
      linkedin,
      role,
      status,
    } = validatedData;

    await prisma.user.update({
      where: {
        email: validatedData.email,
      },
      data: {
        ...(name && { name }),
        ...(lastname && { lastname }),
        ...(phone && { phone }),
        ...(position && { position }),
        ...(linkedin && { linkedin }),
        ...(role && { role }),
        ...(password && { password: await bcrypt.hash(password, 10) }),
        status,
      },
    });

    return NextResponse.json(
      { message: "User updated successfully" },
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
