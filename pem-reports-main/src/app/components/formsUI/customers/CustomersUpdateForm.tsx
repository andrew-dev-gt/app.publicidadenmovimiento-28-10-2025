"use client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import axiosInstance from "@/lib/axiosInstance";

import { Form, FormItem, FormLabel } from "@/components/ui/form";
import { FormControl, FormField, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button, buttonVariants } from "@/components/ui/button";
import { PenSquare, X } from "lucide-react";
import { customerUpdateSchema } from "@/schemas/customer.schema";
import { useCustomerStore } from "@/stores/customer.store";
import { useEffect } from "react";
import axios from "axios";

const defaultFormValues = {
  name: "",
  representative: "",
  email: "",
  phone: "",
  address: "",
  city: "",
};
export default function CustomersUpdateForm() {
  const { customer, clearCustomer } = useCustomerStore(); // Estado del cliente
  type CustomerUpdateFormType = z.infer<typeof customerUpdateSchema>;

  const form = useForm<CustomerUpdateFormType>({
    resolver: zodResolver(customerUpdateSchema),
    defaultValues: defaultFormValues,
  });

  const router = useRouter();
  const { toast } = useToast();

  // update customer
  const onSubmit = async (values: CustomerUpdateFormType) => {
    try {
      const resp = await axiosInstance.put("/api/protected/customers", values);
      if (resp.status === 200) {
        clearCustomer();
        toast({
          variant: "default",
          title: "Cliente actualizado",
          description: "El Cliente ha sido actualizado exitosamente",
        });
        return router.push("/dashboard/customers");
      }
    } catch (error: unknown) {
      let errorMessage = "Ha ocurrido un error al actualizar al cliente";
      let errorTitle = "Error en el servidor";

      if (axios.isAxiosError(error) && error.response?.status === 409) {
        errorMessage = "Este email ya ha sido registrado";
        errorTitle = "Email ya registrado";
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
    if (customer) {
      form.setValue("name", customer.name);
      form.setValue("representative", customer.representative);
      form.setValue("email", customer.email);
      form.setValue("phone", customer.phone);
      form.setValue("address", customer.address);
      form.setValue("city", customer.city);
    }
  }, [customer, form]);

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className=" relative min-h-[calc(100vh-88px)] w-full overflow-y-auto "
      >
        <div className=" pb-[100px] border border-black ">
          <div className=" my-12 text-center ">
            <h2 className=" text-title text-2xl ">
              Actualizar datos del cliente
            </h2>
          </div>

          {/* inputs */}
          <div className=" max-sm:w-[90%] sm:w-[500px] mx-auto p-[20px] space-y-5 bg-bg_header rounded border border-red-500 borderborder_high/50 ">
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
                      placeholder="Nombre del cliente"
                      type="name"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="representative"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Representante{" "}
                    <span className="text-subtitle">(opcional)</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      className=" bg-white"
                      {...field}
                      placeholder="Nombre del representante"
                      type="text"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Correo Electrónico</FormLabel>
                  <FormControl>
                    <Input
                      className=" bg-white "
                      {...field}
                      placeholder="Correo Electrónico"
                      type="email"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Teléfono <span className="text-subtitle">(opcional)</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      className=" bg-white"
                      {...field}
                      placeholder="4321 5678"
                      type="text"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Dirección <span className="text-subtitle">(opcional)</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      className=" bg-white"
                      {...field}
                      placeholder="Dirección..."
                      type="text"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="city"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Ciudad <span className="text-subtitle">(opcional)</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      className=" bg-white"
                      {...field}
                      placeholder="Ciudad..."
                      type="text"
                    />
                  </FormControl>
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
                className="w-[150px] bg-primary_ hover:bg-primaryHover "
              >
                <PenSquare />
                Actualizar cliente
              </Button>
            </div>
          </div>
        </div>
      </form>
    </Form>
  );
}
