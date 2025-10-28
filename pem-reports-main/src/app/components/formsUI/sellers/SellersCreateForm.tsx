"use client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { usersSchema } from "@/schemas/users.schema";
import { useToast } from "@/hooks/use-toast";
import { defaultPassword, roles } from "@/constants";
import axiosInstance from "@/lib/axiosInstance";

import { Form, FormItem, FormLabel } from "@/components/ui/form";
import { FormControl, FormField, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button, buttonVariants } from "@/components/ui/button";
import { SelectContent, SelectTrigger } from "@/components/ui/select";
import { Tooltip, TooltipContent } from "@/components/ui/tooltip";
import { Select, SelectItem, SelectValue } from "@/components/ui/select";
import { TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Copy, KeyRound, Plus, Save, X } from "lucide-react";
import axios from "axios";
import { getButtonSubmitterName } from "@/lib/getButtonSubmitterName";

const defaultFormValues = {
  name: "",
  lastname: "",
  email: "",
  password: defaultPassword,
  phone: "",
  position: "",
  linkedin: "",
  role: "",
};
export default function SellersCreateForm() {
  type LoginFormType = z.infer<typeof usersSchema>;
  defaultFormValues.role = roles[1].label; // Vendedor

  const form = useForm<LoginFormType>({
    resolver: zodResolver(usersSchema),
    defaultValues: defaultFormValues,
  });

  const router = useRouter();
  const { toast } = useToast();

  // create seller
  const onSubmit = async (
    values: LoginFormType,
    e?: React.BaseSyntheticEvent
  ) => {
    const buttonName = e ? getButtonSubmitterName(e) : "save"; // to know which button submitter was clicked

    try {
      const resp = await axiosInstance.post("/api/protected/users", values);
      if (resp.status === 201) {
        form.reset();
        toast({
          variant: "default",
          title: "Vendedor creado",
          description: "El vendedor ha sido creado exitosamente",
        });
        if (buttonName === "save") {
          return router.push("/dashboard/sellers");
        }
      } else {
        toast({
          variant: "destructive",
          title: "Error al crear vendedor",
          description: "Ha ocurrido un error al crear al vendedor",
        });
      }
    } catch (error: unknown) {
      let errorMessage = "Ha ocurrido un error al crear al vendedor";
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

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className=" relative min-h-[calc(100vh-88px)] w-full overflow-y-auto "
      >
        <div className=" pb-[100px] ">
          <div className=" my-12 text-center ">
            <h1 className=" mb-2 text-title text-2xl ">
              Ingrese los datos del usuario (Vendedor)
            </h1>
            <p className=" mx-auto max-w-[500px] text-subtitle ">
              Recuerde que el nuevo vendedor será parte de los usuarios con
              acceso a la aplicación a través de su email y contraseña.
            </p>
          </div>

          {/* inputs */}
          <div className=" max-sm:w-[90%] sm:w-[500px] mx-auto p-[20px] space-y-5 bg-bg_header rounded border border-border_high/50 ">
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

            <div className=" px-2 py-1 w-full bg-bgcontent rounded border border-border_high bg-gray-50 ">
              <div className=" mb-2">
                <p className=" ">Contraseña por Defecto</p>
                <small className=" text-[#780000] ">
                  No olvide avisar de cambiar esta contraseña por una más segura
                  al ingresar por primera vez.
                </small>
              </div>
              <div className=" flex items-center space-x-2">
                <div className=" flex items-center mr-4 px-1 space-x-2 bg-white rounded ">
                  <KeyRound size={16} />
                  <span>{defaultPassword}</span>
                </div>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        type="button"
                        onClick={() =>
                          navigator.clipboard.writeText(defaultPassword)
                        }
                        className=" border "
                        variant="ghost"
                      >
                        <Copy />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Copiar contraseña</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
            </div>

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
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Rol</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccione un rol" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value={roles[1].value} key={roles[1].value}>
                        {roles[1].label}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </FormItem>
              )}
            />
          </div>

          {/* footer form */}
          <div className=" max-sm:left-0 max-md:left-0 md:left-0 lg:left-[240px] fixed bottom-0 right-0 flex justify-between items-center px-[20px] h-[66px] bg-bg_form_footer border-t border-border_form_footer ">
            <div>
              <Link
                href="/dashboard/sellers"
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
