import { z } from "zod";

export const contractSchema = z.object({
  name: z.string().min(1, "Ingrese un nombre"),
  startDate: z.date({
    required_error: "Seleccione una fecha de inicio.",
  }),
  endDate: z.date({
    required_error: "Seleccione una fecha de fin.",
  }),
});
