import nodemailer from "nodemailer";
import { type NextRequest, NextResponse } from "next/server";

// Configurar el transporter
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || "smtppro.zoho.com",
  port: Number(process.env.EMAIL_PORT) || 465,
  secure: true,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

// Función para validar el email
const isValidEmail = (email: string) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

export async function POST(request: NextRequest) {
  try {
    // Obtener y validar el body
    const body = await request.json();
    const { to, subject, text, html } = body;

    // Validaciones
    if (!to || !isValidEmail(to)) {
      return NextResponse.json(
        { error: "Invalid recipient email" },
        { status: 400 }
      );
    }

    if (!subject) {
      return NextResponse.json(
        { error: "Subject is required" },
        { status: 400 }
      );
    }

    if (!text && !html) {
      return NextResponse.json(
        { error: "Either text or HTML content is required" },
        { status: 400 }
      );
    }

    // Configurar el email
    const mailOptions = {
      from: {
        name: process.env.EMAIL_SENDER || "PEM",
        address: process.env.EMAIL_USER || "andydeleon@cnplagencia.com",
      },
      to,
      subject,
      text,
      html: html || text, // Si no hay HTML, usar el texto plano
    };

    // Enviar el email
    const info = await transporter.sendMail(mailOptions);

    return NextResponse.json(
      {
        message: "Email sent successfully",
        messageId: info.messageId,
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    if (error instanceof Error) {
      return NextResponse.json(
        {
          error: "Error sending email",
          details: error.message,
        },
        { status: 500 }
      );
    } else {
      return NextResponse.json(
        {
          error: "Error sending email",
          details: "An unknown error occurred while sending the email",
        },
        { status: 500 }
      );
    }
  }
}
