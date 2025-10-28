"use client";
export const dynamic = "force-dynamic";

import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useToast } from "@/hooks/use-toast";
import axiosInstance from "@/lib/axiosInstance";
import { format } from "date-fns";
import { es } from "date-fns/locale";

import { Form, FormItem, FormLabel } from "@/components/ui/form";
import { FormControl, FormField, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button, buttonVariants } from "@/components/ui/button";
import { CalendarIcon, Plus, Save, X } from "lucide-react";
import { contractSchema } from "@/schemas/contract.schema";
import { Popover, PopoverContent } from "@/components/ui/popover";
import { PopoverTrigger } from "@/components/ui/popover";
import clsx from "clsx";
import { Calendar } from "@/components/ui/calendar";
import { useState } from "react";
import { ContractInterface } from "@/types/types";
import axios from "axios";
import { getButtonSubmitterName } from "@/lib/getButtonSubmitterName";

const defaultFormValues = {
  name: "",
  startDate: undefined,
  endDate: undefined,
};

export default function ContractsCreateForm() {
  const [openStartDate, setOpenStartDate] = useState(false);
  const [openEndDate, setOpenEndDate] = useState(false);
  //
  const [startDate, setStartDate] = useState<Date | undefined>();
  const params = useSearchParams();
  const customerCode = params.get("customerCode");

  const form = useForm<ContractInterface>({
    resolver: zodResolver(contractSchema),
    defaultValues: defaultFormValues,
  });

  const router = useRouter();
  const { toast } = useToast();

  const onSubmit = async (
    values: ContractInterface,
    e?: React.BaseSyntheticEvent
  ) => {
    const buttonName = e ? getButtonSubmitterName(e) : "save"; // to know which button submitter was clicked

    try {
      const resp = await axiosInstance.post(
        `/api/protected/customers/contracts?customerCode=${customerCode}`,
        values
      );
      if (resp.status === 201) {
        toast({
          variant: "default",
          title: "Contrato creado",
          description: "El Contrato ha sido creado exitosamente",
        });
        form.reset();
        if (buttonName === "save") {
          return router.push(
            `/dashboard/customers/contracts?customerCode=${customerCode}`
          );
        }
      }
      return;
    } catch (error: unknown) {
      let errorTitle;
      let errorMessage;

      if (axios.isAxiosError(error) && error.response?.status === 409) {
        errorTitle = "Contrato existente";
        errorMessage = "Este contrato ya ha sido creado";
      } else if (axios.isAxiosError(error) && error.response?.status === 400) {
        errorTitle = "Faltan datos requeridos";
        errorMessage = "Por favor complete todos los campos requeridos";
      } else if (axios.isAxiosError(error) && error.response?.status === 404) {
        errorTitle = "Cliente no encontrado";
        errorMessage = "No se encontró el cliente especificado";
      } else {
        errorTitle = "Error en el servidor";
        errorMessage = "Ha ocurrido un error al crear el contrato";
      }

      toast({
        variant: "destructive",
        title: errorTitle,
        description: errorMessage,
      });
    }
  };

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className=" relative min-h-[calc(100vh-88px)] w-full overflow-y-auto "
      >
        <div className=" pb-[100px] ">
          <div className=" mt-12 mb-6 text-center ">
            <h2 className=" text-title text-2xl ">
              Ingrese los datos del contrato
            </h2>
          </div>

          {/* inputs */}
          <div className=" max-sm:w-[90%] sm:w-[500px] mx-auto p-[20px] space-y-5 bg-bg_header rounded border border-border_high/50 ">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre de contrato</FormLabel>
                  <FormControl>
                    <Input
                      className=" bg-white "
                      {...field}
                      placeholder="Nombre del contrato"
                      type="name"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {/* Start Date */}
            <FormField
              control={form.control}
              name="startDate"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Fecha de inicio</FormLabel>
                  <Popover open={openStartDate} onOpenChange={setOpenStartDate}>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant={"outline"}
                          className={clsx(
                            "w-[240px] pl-3 text-left font-normal",
                            !field.value && "text-muted-foreground"
                          )}
                          onClick={() => setOpenStartDate((prev) => !prev)}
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
                        selected={field.value || undefined}
                        onSelect={(date) => {
                          setStartDate(date); // Sirve para limitar la fecha minima en el Calendario de final
                          if (date) {
                            form.setValue(field.name, date); // Establece el valor en el formulario
                            setOpenStartDate(false); // Cierra el Popover
                          }
                        }}
                        locale={es}
                        initialFocus
                        disabled={(date) => date < new Date("1900-01-01")}
                        // onDayClick={() => setOpenStartDate(true)}
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />
            {/* End Date */}
            <FormField
              control={form.control}
              name="endDate"
              render={({ field }) => (
                <FormItem className="flex flex-col min-w-full ">
                  <FormLabel>Fecha de fin</FormLabel>
                  <Popover open={openEndDate} onOpenChange={setOpenEndDate}>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant={"outline"}
                          className={clsx(
                            "w-[240px] pl-3 text-left font-normal",
                            !field.value && "text-muted-foreground"
                          )}
                          onClick={() => setOpenEndDate((prev) => !prev)}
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
                        selected={field.value}
                        // onSelect={field.onChange}
                        locale={es}
                        onSelect={(date) => {
                          if (date) {
                            form.setValue(field.name, date); // Establece el valor en el formulario
                            setOpenEndDate(false); // Cierra el Popover
                          }
                        }}
                        initialFocus
                        disabled={(date) =>
                          !startDate ||
                          date <= startDate ||
                          date < new Date("1900-01-01")
                        }
                        // onDayClick={() => setOpenStartDate(true)}
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {/* footer form */}
          <div className=" max-sm:left-0 max-md:left-0 md:left-0 lg:left-[240px] fixed bottom-0 right-0 flex justify-between items-center px-[20px] h-[66px] bg-bg_form_footer border-t border-border_form_footer ">
            <div>
              <Link
                href="/dashboard/customers"
                className={buttonVariants({ variant: "secondary" })}
              >
                <X />
                Cancelar
              </Link>
            </div>
            <div className=" flex items-center space-x-4 ">
              <Button
                type="submit"
                name="save-and-create"
                variant={"ghost"}
                className=" max-sm:hidden w-[200px] border text-primary_ border-border_primary hover:text-primaryHover hover:border-primaryHover !bg-transparent "
              >
                <Plus />
                Guardar y crear nuevo
              </Button>
              <Button
                type="submit"
                name="save"
                className="w-[150px] bg-primary_ hover:bg-primaryHover "
              >
                <Save />
                Guardar
              </Button>
            </div>
          </div>
        </div>
      </form>
    </Form>
  );
}
