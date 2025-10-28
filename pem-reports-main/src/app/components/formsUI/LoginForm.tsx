"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { loginSchema } from "@/schemas/login.schema";
import axiosInstance from "@/lib/axiosInstance";
// UI Components
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardDescription } from "@/components/ui/card";
import { CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormMessage } from "@/components/ui/form";
import { FormField, FormItem, FormLabel } from "@/components/ui/form";
import { AlertCircle, Eye, EyeOff, Loader2, LogIn } from "lucide-react";
import { useSessionStore } from "@/stores/session.store";
import axios from "axios";

export default function LoginForm() {
  const [formMessage, setFormMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false); // para mostrar contraseña
  const { setSession } = useSessionStore();

  type LoginFormType = z.infer<typeof loginSchema>;
  const form = useForm<LoginFormType>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const router = useRouter();

  const onSubmit = async (values: LoginFormType) => {
    // manage loading state
    try {
      const resp = await axiosInstance.post("/api/public/login", values);
      if (resp.status === 201) {
        setSession(resp.data.user); // Guardar usuario en el estado de la sesión and local storage
        router.push("/dashboard");
      }
    } catch (error: unknown) {
      let errorMessage;
      if (axios.isAxiosError(error) && error.response) {
        if (error.response.status === 401) {
          errorMessage = "Email o contraseña incorrectos";
        } else if (error.response.status === 400) {
          errorMessage = "Ingrese un correo electrónico y una contraseña";
        } else {
          errorMessage = "Ha ocurrido un error al ingresar";
        }
      } else {
        errorMessage = "Ha ocurrido un error al ingresar";
      }
      setFormMessage(errorMessage);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-10">
        <Card className=" bg-[#FAC2A7] ">
          <CardHeader>
            <CardTitle className=" text-primary_ text-2xl">
              Hola, ¡bienvenido de nuevo!
            </CardTitle>
            <CardDescription className=" text-subtitle ">
              Inicia sesión para ingresar al sistema
            </CardDescription>
          </CardHeader>
          <CardContent className=" space-y-4 ">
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
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Contraseña</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input
                        className=" bg-white"
                        {...field}
                        placeholder="Contraseña"
                        type={showPassword ? "text" : "password"}
                      />
                      <button
                        type="button"
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {!showPassword ? (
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

            {/* form submiting message */}
            {formMessage && (
              <Alert className=" w-full  " variant={"destructive"}>
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{formMessage}</AlertDescription>
              </Alert>
            )}
          </CardContent>

          <CardFooter>
            <Button
              type="submit"
              className="w-full bg-primary_ hover:bg-primaryHover "
              disabled={form.formState.isSubmitting}
            >
              {form.formState.isSubmitting ? (
                <>
                  <Loader2 className="animate-spin" />
                  Autenticando
                </>
              ) : (
                <>
                  <LogIn className="mr-2" />
                  Ingresar
                </>
              )}
            </Button>
          </CardFooter>
        </Card>
      </form>
    </Form>
  );
}
