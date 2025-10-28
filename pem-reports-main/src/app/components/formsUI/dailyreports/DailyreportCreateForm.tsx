"use client";
/* eslint-disable prefer-const */
export const dynamic = "force-dynamic";

import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import axiosInstance from "@/lib/axiosInstance";

import { format } from "date-fns";
import { es } from "date-fns/locale";

import { Form, FormItem, FormLabel } from "@/components/ui/form";
import { FormControl, FormField } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CalendarIcon, Save } from "lucide-react";
import { dailyreportSchema } from "@/schemas/dailyreport.schema";
import { Popover, PopoverTrigger } from "@/components/ui/popover";
import { PopoverContent } from "@/components/ui/popover";
import clsx from "clsx";
import { Calendar } from "@/components/ui/calendar";
import { useEffect, useState } from "react";
import { useDailyreportImagesStore } from "@/stores/dailyreport-images.store";
import dayjs from "dayjs";
import { getCars, getPersons } from "@/lib/mathFormsDailyreports";
import { getMotorcycles } from "@/lib/mathFormsDailyreports";
import { ExternalLinkIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import axios from "axios";
import { LoaderAnimation } from "../../Icons/Icons";

const defaultValues = {
  persons: "",
  motorcycles: "",
  cars: "",
  location: "",
  updated_at: undefined,
};
export default function DailyreportCreateForm({
  dailyreportsLength,
  reportCode,
}: {
  dailyreportsLength: number;
  reportCode: string;
}) {
  type DailyreportFormType = z.infer<typeof dailyreportSchema>;
  const [openEndDate, setOpenEndDate] = useState(false);

  const { dailyreport, setDailyreport } = useDailyreportImagesStore();

  const searchParams = useSearchParams();
  const reportcode = searchParams.get("reportcode");

  const form = useForm<DailyreportFormType>({
    resolver: zodResolver(dailyreportSchema),
    defaultValues: defaultValues,
  });

  const { toast } = useToast();

  // create dailyreport
  const onSubmit = async (values: DailyreportFormType) => {
    // eslint-disable-next-line prefer-const
    let toastId: ReturnType<typeof toast>;

    toastId = toast({
      title: "Agregando estadísticas",
      description: "Por favor espere...",
      duration: Infinity,
      action: (
        <span className="w-[24px] h-[24px]">
          <LoaderAnimation />
        </span>
      ),
    });

    // Stats calculations
    // 1.
    values.persons = getPersons(
      values.persons,
      values.motorcycles,
      values.cars
    );
    // 2.
    values.cars = getCars(values.cars);
    // 3.
    values.motorcycles = getMotorcycles(values.motorcycles);

    try {
      // this request first verify by ReportId if the report has already a daily report for the date (don't repeat updates for the same date)
      const resp = await axiosInstance.post(
        `/api/protected/customers/contracts/routes/report/dailyreport?reportcode=${reportcode}`,
        values
      );
      if (resp.status === 201) {
        toastId.dismiss();

        setDailyreport(resp.data.dailyreport);
        toast({
          title: "Estadísticas agregadas",
          description:
            "Las estadísticas han sido asignadas. Ahora puede agregar imágenes",
        });
      }
    } catch (error: unknown) {
      toastId.dismiss();
      let errorMessage = "Ha ocurrido un error al agregar las estadísticas";
      let errorTitle = "Error en el servidor";

      if (axios.isAxiosError(error) && error.response?.status === 409) {
        errorMessage = `La fecha ${dayjs(values.updated_at).format(
          "DD/MM/YYYY"
        )} ya tiene una actualización`;
        errorTitle = "Actualización existente";
      } else if (axios.isAxiosError(error) && error.response?.status === 400) {
        errorMessage = "Por favor complete todos los campos requeridos";
        errorTitle = "Faltan datos requeridos";
      }

      toast({
        variant: "destructive",
        title: errorTitle,
        description: errorMessage,
      });
    }
  };

  useEffect(() => {
    if (dailyreport) {
      form.setValue("persons", String(dailyreport?.stats_persons) || "");
      form.setValue(
        "motorcycles",
        String(dailyreport?.stats_motorcycles) || ""
      );
      form.setValue("cars", String(dailyreport?.stats_cars) || "");
      form.setValue("location", String(dailyreport?.location) || "");
      if (dailyreport?.date) {
        form.setValue("updated_at", new Date(dailyreport.date));
      }
    } else {
      // Si el dailyreport es finalizado, limpiar los valores del formulario
      form.reset();
    }
  }, [dailyreport, form]);

  return (
    <div>
      {dailyreportsLength > 0 && !dailyreport && (
        <a
          href={`${process.env.NEXT_PUBLIC_BASE_URL}/reports?reportcode=${reportCode}`}
          target="_blank"
          rel="noreferrer"
          className={clsx(
            "flex items-center space-x-1 ml-1 bg-title",
            buttonVariants({})
          )}
        >
          Ver reporte
          <ExternalLinkIcon className="w-4 h-4 " />
        </a>
      )}
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className=" w-full ">
          <div>
            {/* inputs */}
            <div className=" mx-auto py-[10px] space-y-2 bg-bg_header rounded ">
              <FormField
                control={form.control}
                name="persons"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel># Personas</FormLabel>
                    <FormControl>
                      <Input
                        className=" bg-white "
                        {...field}
                        placeholder="Ingrese el número"
                        disabled={dailyreport !== null}
                        onKeyDown={(
                          e: React.KeyboardEvent<HTMLInputElement>
                        ) => {
                          if (
                            !/[0-9]/.test(e.key) &&
                            e.key !== "Backspace" &&
                            e.key !== "Tab"
                          ) {
                            e.preventDefault();
                          }
                        }}
                      />
                    </FormControl>
                    {/* <FormMessage /> */}
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="motorcycles"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel># Motocicletas</FormLabel>
                    <FormControl>
                      <Input
                        className=" bg-white"
                        {...field}
                        placeholder="Ingrese el número"
                        type="text"
                        disabled={dailyreport !== null}
                        onKeyDown={(
                          e: React.KeyboardEvent<HTMLInputElement>
                        ) => {
                          if (
                            !/[0-9]/.test(e.key) &&
                            e.key !== "Backspace" &&
                            e.key !== "Tab"
                          ) {
                            e.preventDefault();
                          }
                        }}
                      />
                    </FormControl>
                    {/* <FormMessage /> */}
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="cars"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel># Vehículos</FormLabel>
                    <FormControl>
                      <Input
                        className=" bg-white "
                        {...field}
                        placeholder="Ingrese el número"
                        disabled={dailyreport !== null}
                        onKeyDown={(
                          e: React.KeyboardEvent<HTMLInputElement>
                        ) => {
                          if (
                            !/[0-9]/.test(e.key) &&
                            e.key !== "Backspace" &&
                            e.key !== "Tab"
                          ) {
                            e.preventDefault();
                          }
                        }}
                      />
                    </FormControl>
                    {/* <FormMessage /> */}
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="location"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Locación</FormLabel>
                    <FormControl>
                      <Input
                        className=" bg-white "
                        {...field}
                        placeholder="Ingrese una locación"
                        disabled={dailyreport !== null}
                      />
                    </FormControl>
                    {/* <FormMessage /> */}
                  </FormItem>
                )}
              />

              <div className=" !mt-4 ">
                <FormField
                  control={form.control}
                  name="updated_at"
                  render={({ field }) => (
                    <FormItem className="flex flex-col ">
                      <FormLabel>Fecha de actualización</FormLabel>
                      <Popover open={openEndDate} onOpenChange={setOpenEndDate}>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant={"outline"}
                              className={clsx(
                                "w-full pl-3 text-left font-normal ",
                                !field.value && "text-muted-foreground"
                              )}
                              onClick={() => setOpenEndDate((prev) => !prev)}
                              disabled={dailyreport !== null}
                            >
                              {field.value ? (
                                format(field.value, "PPP", { locale: es })
                              ) : (
                                <span>Seleccione una fecha</span>
                              )}
                              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={field.value || dailyreport?.date}
                            // onSelect={field.onChange}
                            locale={es}
                            onSelect={(date) => {
                              if (date) {
                                form.setValue(field.name, date); // Establece el valor en el formulario
                                setOpenEndDate(false); // Cierra el Popover
                              }
                            }}
                            disabled={dailyreport !== null}
                          />
                        </PopoverContent>
                      </Popover>
                      {/* <FormMessage /> */}
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <Button
              type="submit"
              name="save"
              className="w-full bg-primary_ hover:bg-primaryHover "
            >
              <Save />
              Agregar fecha y datos
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
