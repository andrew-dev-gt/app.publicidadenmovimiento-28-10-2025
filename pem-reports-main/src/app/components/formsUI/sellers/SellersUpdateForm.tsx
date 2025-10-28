"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { usersSchema } from "@/schemas/users.schema";
import { useToast } from "@/hooks/use-toast";
import { roles } from "@/constants";
import axiosInstance from "@/lib/axiosInstance";
import { useUserStore } from "@/stores/users.store";
import { Form, FormDescription } from "@/components/ui/form";
import { FormItem, FormLabel } from "@/components/ui/form";
import { FormControl, FormField, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button, buttonVariants } from "@/components/ui/button";
import { SelectContent, SelectTrigger } from "@/components/ui/select";
import { Select, SelectItem, SelectValue } from "@/components/ui/select";
import { Eye, EyeOff, SquarePen, X } from "lucide-react";
import { useEffect } from "react";
import { Switch } from "@/components/ui/switch";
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
  status: true,
};
export default function SellersUpdateForm() {
  const [showPassword, setShowPassword] = useState(false);
  type SellerUpdateFormType = z.infer<typeof usersSchema>;
  const form = useForm<SellerUpdateFormType>({
    resolver: zodResolver(usersSchema),
    defaultValues: defaultFormValues,
  });

  const { user, clearUser } = useUserStore();

  const router = useRouter();
  const { toast } = useToast();

  const handleCancelSellerEdit = () => {
    clearUser();
    return router.push("/dashboard/sellers");
  };

  // update seller
  const onSubmit = async (values: SellerUpdateFormType) => {
    try {
      const resp = await axiosInstance.put("/api/protected/users", values);
      if (resp.status === 200) {
        clearUser(); // Limpia el estado del vendedor (usuario) que se actualizo.
        toast({
          title: "Vendedor actualizado",
          description: "Datos actualizados correctamente",
        });
        router.push("/dashboard/sellers");
      }
    } catch (error: unknown) {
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
        errorMessage =
          "Ha ocurrido un error desconocido al actualizar al vendedor";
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
      form.setValue("status", user?.status);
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
              Actualizar datos del vendedor (usuario)
            </h2>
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
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Contraseña</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input
                        className="bg-white pr-10"
                        {...field}
                        type={showPassword ? "text" : "password"}
                        placeholder="Ingrese contraseña"
                      />
                      <button
                        type="button"
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? (
                          <EyeOff size={16} />
                        ) : (
                          <Eye size={16} />
                        )}
                      </button>
                    </div>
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
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Rol</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={user?.role}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccione un rol" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {roles.map((role) => (
                        <SelectItem value={role.value} key={role.value}>
                          {role.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormItem>
              )}
            />

            {/* activate / deactivate */}
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                  <div className="space-y-0.5">
                    <FormLabel>
                      Estado ({user?.status ? "Activo" : "Inactivo"})
                    </FormLabel>
                    {!field.value && (
                      <FormDescription className=" text-red-400 ">
                        Al desactivar a un vendedor, éste ya no podrá ingresar
                        al sistema.
                      </FormDescription>
                    )}
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      aria-readonly
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>

          {/* footer form */}
          <div className=" max-sm:left-0 max-md:left-0 md:left-0 lg:left-[240px] fixed bottom-0 right-0 flex justify-between items-center px-[20px] h-[66px] bg-bg_form_footer border-t border-border_form_footer ">
            <div>
              <Button
                type="button"
                onClick={handleCancelSellerEdit}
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
                Actualizar vendedor
              </Button>
            </div>
          </div>
        </div>
      </form>
    </Form>
  );
}
