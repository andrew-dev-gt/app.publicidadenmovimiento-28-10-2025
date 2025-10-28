import { z } from "zod";

export const customerSchema = z.object({
  name: z.string().min(1, "Ingrese un nombre"),
  representative: z.string().optional(),
  email: z
    .string()
    .min(1, "Ingrese un correo electrónico")
    .email("Ingrese un correo electrónico válido"),
  phone: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  logo: z
    .instanceof(File, { message: "El archivo debe ser una imagen" }) // Valida que sea un archivo
    .refine(
      (file) => file.type.startsWith("image/"), // Verifica que sea una imagen
      "El archivo debe ser una imagen"
    ),
});

// when a customer is updated, the logo_url is not updated
export const customerUpdateSchema = z.object({
  name: z.string().min(1, "Ingrese un nombre"),
  representative: z.string().optional(),
  email: z
    .string()
    .min(1, "Ingrese un correo electrónico")
    .email("Ingrese un correo electrónico válido"),
  phone: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
});
