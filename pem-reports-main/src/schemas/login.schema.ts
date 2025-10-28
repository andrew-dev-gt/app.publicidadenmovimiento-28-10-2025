import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string()
    .min(1, "Ingrese un correo electrónico")
    .email("Ingrese un correo electrónico válido"),
  password: z.string().min(1, "Ingrese una contraseña"),
});
