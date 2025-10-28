"use client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { usersSchema } from "@/schemas/users.schema";
import { useToast } from "@/hooks/use-toast";
import axiosInstance from "@/lib/axiosInstance";

import { Form, FormItem, FormLabel } from "@/components/ui/form";
import { FormControl, FormField, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button, buttonVariants } from "@/components/ui/button";
import { SquarePen, X } from "lucide-react";
import { useEffect } from "react";
import { EditableUser } from "@/types/types";
import axios from "axios";

const defaultFormValues = {
  name: "",
  lastname: "",
  email: "",
  password: "",
  phone: "",
  position: "",
  linkedin: "",
  role: "",
};
export default function AccountUpdateForm({ user }: { user: EditableUser }) {
  type LoginFormType = z.infer<typeof usersSchema>;
  const form = useForm<LoginFormType>({
    resolver: zodResolver(usersSchema),
    defaultValues: defaultFormValues,
  });

  const router = useRouter();
  const { toast } = useToast();

  const onSubmit = async (values: LoginFormType) => {
    try {
      const resp = await axiosInstance.put("/api/protected/users", values);
      if (resp.status === 200) {
        toast({
          title: "Información actualizada",
          description: "Datos actualizados correctamente",
        });
        router.push("/dashboard/account");
      }
    } catch (error: unknown) {
      // ? This errors belongs to the USER UPDATE API, but it's the same for the ACCOUNT UPDATE API
      let errorTitle;
      let errorMessage;

      if (axios.isAxiosError(error) && error.response?.status === 409) {
        errorTitle = "Email ya registrado";
        errorMessage = "Este email ya ha sido registrado";
      } else if (axios.isAxiosError(error) && error.response?.status === 400) {
        errorTitle = "Faltan datos requeridos";
        errorMessage = "Por favor complete todos los campos requeridos";
      } else {
        errorTitle = "Error en el servidor";
        errorMessage = "Ha ocurrido un error al actualizar el usuario";
      }

      toast({
        variant: "destructive",
        title: errorTitle,
        description: errorMessage,
      });
    }
  };

  useEffect(() => {
    if (user) {
      form.setValue("name", user.name);
      form.setValue("lastname", user.lastname);
      form.setValue("email", user.email);
      form.setValue("phone", user.phone);
      form.setValue("position", user.position);
      form.setValue("linkedin", user.linkedin);
      form.setValue("role", user?.role || "");
    }
  }, [user, form]);

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className=" relative min-h-[calc(100vh-88px)] w-full overflow-y-auto "
      >
        <div className=" pb-[100px] ">
          <div className=" my-12 text-center ">
            <h2 className=" text-title text-2xl ">
              Actualizar cuenta personal
            </h2>
          </div>

          {/* inputs */}
          <div className=" mx-auto p-[20px] space-y-5 w-[500px] bg-bg_header rounded border border-border_high/50 ">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre</FormLabel>
                  <FormControl>
                    <Input
                      className=" bg-white "
                      {...field}
                      placeholder="Nombre"
                      type="name"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="lastname"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Apellido</FormLabel>
                  <FormControl>
                    <Input
                      className=" bg-white"
                      {...field}
                      placeholder="Apellido"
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
              disabled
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
              name="position"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Cargo <span className="text-subtitle">(opcional)</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      className=" bg-white"
                      {...field}
                      placeholder="Gerente de ventas"
                      type="text"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="linkedin"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    LinkedId <span className="text-subtitle">(opcional)</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      className=" bg-white"
                      {...field}
                      placeholder="https://linkedin.com/in/username"
                      type="text"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {/* role */}
            <FormField
              control={form.control}
              name="role"
              disabled
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Rol</FormLabel>
                  <FormControl>
                    <Input className=" bg-white" {...field} type="text" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {/* footer form */}
          <div className=" fixed bottom-0 right-0 left-[240px] flex justify-between items-center px-[20px] h-[66px] bg-bg_form_footer border-t border-border_form_footer ">
            <div>
              <Link
                href="/dashboard/account"
                className={buttonVariants({ variant: "secondary" })}
              >
                <X />
                Cancelar
              </Link>
            </div>
            <div className=" flex items-center space-x-4 ">
              <Button
                type="submit"
                name="save"
                className=" bg-primary_ hover:bg-primaryHover "
              >
                <SquarePen />
                Actualizar datos
              </Button>
            </div>
          </div>
        </div>
      </form>
    </Form>
  );
}
