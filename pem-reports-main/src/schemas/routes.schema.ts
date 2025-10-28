import { z } from "zod";

export const routesSchema = z.object({
  name: z.string().min(1, "Ingrese un nombre"),
  company: z.string().min(1, "Seleccione una empresa"),
});
