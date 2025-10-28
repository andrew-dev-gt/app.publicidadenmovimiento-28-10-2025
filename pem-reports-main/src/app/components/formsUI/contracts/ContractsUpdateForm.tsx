"use client";
export const dynamic = "force-dynamic";

import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import axiosInstance from "@/lib/axiosInstance";
import { format } from "date-fns";
import { es } from "date-fns/locale";

import { Form, FormDescription } from "@/components/ui/form";
import { FormItem, FormLabel } from "@/components/ui/form";
import { FormControl, FormField, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button, buttonVariants } from "@/components/ui/button";
import { CalendarIcon, SquarePen, X } from "lucide-react";
import { useEffect, useState } from "react";
import { contractSchema } from "@/schemas/contract.schema";
import { useContractStore } from "@/stores/contracts.store";
import { Popover, PopoverTrigger } from "@/components/ui/popover";
import { PopoverContent } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import clsx from "clsx";
import axios from "axios";

const defaultFormValues = {
  name: "",
  startDate: new Date(),
  endDate: new Date(),
};
export default function ContractsUpdateForm() {
  type LoginFormType = z.infer<typeof contractSchema>;
  const [openStartDate, setOpenStartDate] = useState(false);
  const [openEndDate, setOpenEndDate] = useState(false);
  //
  const [startDate, setStartDate] = useState<Date | undefined>();

  const searchParams = useSearchParams();
  const contractCode = searchParams.get("contractCode");
  const customerCode = searchParams.get("customercode"); // to redirect back to the customer contracts

  const form = useForm<LoginFormType>({
    resolver: zodResolver(contractSchema),
    defaultValues: defaultFormValues,
  });

  const { contract, clearContract } = useContractStore();

  const router = useRouter();
  const { toast } = useToast();

  const handleCancelContractEdit = () => {
    clearContract();
    return router.back(); // return to customer contracts
  };

  // update user
  const onSubmit = async (values: LoginFormType) => {
    try {
      // console.log(contract);
      const resp = await axiosInstance.put(
        `/api/protected/customers/contracts?contractCode=${contractCode}`,
        values
      );
      console.log(resp);
      if (resp.status === 200) {
        toast({
          title: "Contrato actualizado",
          description: "Datos actualizados correctamente",
        });
        clearContract();
        return router.push(
          `/dashboard/customers/contracts?customerCode=${customerCode}`
        );
      }
    } catch (error: unknown) {
      const errorTitleMap: { [key: number]: string } = {
        409: "Contrato existente",
        400: "Faltan datos requeridos",
        404: "No se encontró el contrato",
        500: "Error en el servidor",
      };
      const errorMessageMap: { [key: number]: string } = {
        409: "Este contrato ya ha sido creado",
        400: "Por favor complete todos los campos requeridos",
        404: "El contrato no existe",
        500: "Ha ocurrido un error al actualizar el contrato",
      };

      if (axios.isAxiosError(error) && error.response) {
        const status = error.response.status || 500;
        const errorTitle = errorTitleMap[status];
        const errorMessage = errorMessageMap[status];
        // first show the error message
        toast({
          variant: "destructive",
          title: errorTitle,
          description: errorMessage,
        });
        // then redirect to the customer contracts page
        if (error.response.status === 404) {
          router.push(
            `/dashboard/customers/contracts?customerCode=${customerCode}`
          );
        }
      } else {
        toast({
          variant: "destructive",
          title: "Error desconocido",
          description: "Ha ocurrido un error desconocido",
        });
      }
    }
  };

  useEffect(() => {
    if (contract) {
      form.setValue("name", contract.name);
      form.setValue("startDate", new Date(contract.startDate));
      form.setValue("endDate", new Date(contract.endDate));
    }
  }, [contract, form]);

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className=" relative min-h-[calc(100vh-88px)] w-full overflow-y-auto "
      >
        <div className=" pb-[100px] ">
          <div className=" my-6 text-center ">
            <h2 className=" text-title text-2xl ">
              Actualizar datos del contrato
            </h2>
          </div>

          {/* inputs */}
          <div className=" max-sm:w-[90%] sm:w-[500px] mx-auto p-[20px] space-y-5 bg-bg_header rounded border border-border_high/50 ">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre de cliente</FormLabel>
                  <FormControl>
                    <Input
                      className=" bg-white "
                      {...field}
                      placeholder="Nombre del ciente"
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
                        selected={field.value}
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
                <FormItem className="flex flex-col">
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
                  <FormDescription>
                    <span>{JSON.stringify(startDate)}</span>
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {/* footer form */}
          <div className=" max-sm:left-0 max-md:left-0 md:left-0 lg:left-[240px] fixed bottom-0 right-0 flex justify-between items-center px-[20px] h-[66px] bg-bg_form_footer border-t border-border_form_footer ">
            <div>
              <Button
                type="button"
                onClick={handleCancelContractEdit}
                className={buttonVariants({ variant: "secondary" })}
              >
                <X />
                Cancelar
              </Button>
            </div>
            <div className=" flex items-center space-x-4 ">
              <Button
                type="submit"
                name="save"
                className=" bg-primary_ hover:bg-primaryHover "
              >
                <SquarePen />
                Actualizar contrato
              </Button>
            </div>
          </div>
        </div>
      </form>
    </Form>
  );
}
