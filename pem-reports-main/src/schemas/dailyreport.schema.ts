import { z } from "zod";

export const dailyreportSchema = z.object({
  persons: z.string().min(1, "Ingrese cantidad de personas"),
  motorcycles: z.string().min(1, "Ingrese cantidad de motos"),
  cars: z.string().min(1, "Ingrese cantidad de vehículos"),
  location: z.string().min(1, "Ingrese la ubicación"),
  updated_at: z.date(),
});
