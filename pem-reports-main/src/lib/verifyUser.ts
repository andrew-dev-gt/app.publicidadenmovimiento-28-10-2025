import bcrypt from "bcryptjs";
import { prisma } from "./prisma";

// this type represents the user object in the database
type User = {
  id: number;
  name: string;
  lastname: string;
  email: string;
  role: string;
  status: boolean;
};

interface VerifyUser {
  user?: User;
  message?: string;
  success: boolean;
  status: number;
}
export async function verifyUser(
  email: string,
  password: string
): Promise<VerifyUser> {
  try {
    // * find user in database
    const user = await prisma.user.findUnique({
      where: { email },
    });

    // ! not found user
    if (!user) {
      return {
        message: "Invalid email or password",
        success: false,
        status: 401,
      };
    }

    // ! user not active
    if (!user.status) {
      return {
        message: "Invalid email or password",
        success: false,
        status: 401,
      };
    }

    // * check password
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return {
        message: "Invalid email or password",
        success: false,
        status: 401,
      };
    }

    return {
      user: {
        id: user.id,
        name: user.name,
        lastname: user.lastname,
        email: user.email,
        role: user.role,
        status: user.status,
      },
      message: "User signed in successfully",
      success: true,
      status: 200,
    };
  } catch (error) {
    console.log(error);
    return {
      message: "Error signing in user",
      success: false,
      status: 500,
    };
  }
}
