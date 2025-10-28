import { z } from "zod";

export const usersSchema = z.object({
  name: z.string().min(1, "Ingrese un nombre"),
  lastname: z.string().min(1, "Ingrese un apellido"),
  email: z
    .string()
    .min(1, "Ingrese un correo electrónico")
    .email("Ingrese un correo electrónico válido"),
  password: z.string().optional(),
  phone: z.string().optional(),
  position: z.string().optional(),
  linkedin: z.string().optional(),
  role: z.string().min(1, "Seleccione un rol"),
  status: z.boolean().optional(),
});
