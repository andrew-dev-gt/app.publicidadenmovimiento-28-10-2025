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
import { Plus, Save, X } from "lucide-react";
import { customerSchema } from "@/schemas/customer.schema";
import axios from "axios";
import { getButtonSubmitterName } from "@/lib/getButtonSubmitterName";
import { useRef } from "react";

const defaultFormValues = {
  name: "",
  representative: "",
  email: "",
  phone: "",
  address: "",
  city: "",
  logo: undefined,
};
export default function CustomersCreateForm() {
  type LoginFormType = z.infer<typeof customerSchema>;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<LoginFormType>({
    resolver: zodResolver(customerSchema),
    defaultValues: defaultFormValues,
  });

  const router = useRouter();
  const { toast } = useToast();

  // create customer
  const onSubmit = async (
    values: LoginFormType,
    e?: React.BaseSyntheticEvent
  ) => {
    const buttonName = e ? getButtonSubmitterName(e) : "save"; // to know which button submitter was clicked

    // Crear un objeto FormData
    const formData = new FormData();

    // Añadir todos los campos de texto
    Object.keys(values).forEach((key) => {
      // No añadir el archivo logo como un campo normal
      if (key !== "logo") {
        const value = values[key as keyof LoginFormType];
        if (value !== undefined) {
          formData.append(key, value.toString());
        }
      }
    });

    // Añadir el archivo como un campo separado
    if (values.logo instanceof File) {
      formData.append("logo", values.logo);
    }

    // Configurar los headers correctos para FormData
    const config = {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    };

    try {
      await axiosInstance.post("/api/protected/customers", formData, config);

      if (buttonName === "save-and-create") {
        form.reset();
        resetFileInput();
        return toast({
          variant: "default",
          title: "Cliente creado",
          description: "El Cliente ha sido creado exitosamente",
        });
      } else {
        toast({
          variant: "default",
          title: "Cliente creado",
          description: "El Cliente ha sido creado exitosamente",
        });
        return router.push("/dashboard/customers");
      }
    } catch (error: unknown) {
      let errorTitle: string;
      let errorMessage: string;

      if (axios.isAxiosError(error)) {
        if (error.response?.status === 409) {
          errorTitle = "Email ya registrado";
          errorMessage = "Este email ya ha sido registrado";
        } else if (error.response?.status === 400) {
          errorTitle = "Faltan datos requeridos";
          errorMessage = "Por favor complete todos los campos requeridos";
        } else {
          errorTitle = "Error en el servidor";
          errorMessage = "Ha ocurrido un error al crear al cliente";
        }
      } else {
        errorTitle = "Error desconocido";
        errorMessage = "Ha ocurrido un error desconocido";
      }

      toast({
        variant: "destructive",
        title: errorTitle,
        description: errorMessage,
      });
    }
  };

  const resetFileInput = () => {
    if (fileInputRef.current) {
      form.resetField("logo");
      fileInputRef.current.value = ""; // Limpia el input manualmente
    }
  };

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className=" relative min-h-[calc(100vh-88px)] w-full overflow-y-auto "
      >
        <div className=" pb-[100px] ">
          <div className=" my-12 text-center ">
            <h1 className=" text-title text-2xl ">
              Ingrese los datos del cliente
            </h1>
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

            <FormField
              control={form.control}
              name="logo"
              render={({ field: { onChange, ...field } }) => (
                <FormItem>
                  <FormLabel>Logo del cliente</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      value={undefined} // Esto evita conflictos de tipos
                      ref={fileInputRef} // Asignar la referencia al input
                      className=" bg-white"
                      type="file"
                      accept="image/*,.png,.jpg,.jpeg,"
                      onChange={(e) => onChange(e.target.files?.[0])}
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
