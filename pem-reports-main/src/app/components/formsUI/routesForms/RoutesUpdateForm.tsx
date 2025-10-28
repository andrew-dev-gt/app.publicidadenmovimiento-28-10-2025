"use client";
export const dynamic = "force-dynamic";

import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import axiosInstance from "@/lib/axiosInstance";

import { Form, FormItem, FormLabel } from "@/components/ui/form";
import { FormControl, FormField, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PenSquare, X } from "lucide-react";
import { useEffect, useState } from "react";
import Autocomplete, { Option } from "../../Autocomplete";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { companies } from "@/constants";
import { routesSchema } from "@/schemas/routes.schema";
import { useRouteStore } from "@/stores/routes.store";
import axios from "axios";

const defaultFormValues = {
  name: "",
  company: "", // Who company manages the route reports (for logo purposes)
};

export default function RoutesUpdateForm() {
  type RoutesFormType = z.infer<typeof routesSchema>;

  // sellers list
  const [sellers, setSellers] = useState([]);
  // seller state value
  const [sellerValue, setSellerValue] = useState<Option | null>(null);
  const [sellerErrorMessage, setSellerErrorMessage] = useState<boolean>(false);

  const params = useSearchParams();
  const contractCode = params.get("contractcode");
  const contractName = params.get("contractname");
  const routeCode = params.get("routecode");

  const { route, clearRoute } = useRouteStore(); // Zustand

  defaultFormValues.company = String(route?.company); // set the company name in the select company field

  const form = useForm<RoutesFormType>({
    resolver: zodResolver(routesSchema),
    defaultValues: defaultFormValues,
  });

  const router = useRouter();
  const { toast } = useToast();

  const handleCancelRouteEdit = () => {
    clearRoute();
    return router.back();
  };

  // update user
  const onSubmit = async (values: RoutesFormType) => {
    if (sellerErrorMessage) {
      return;
    }
    const routeValues = { ...values, sellerId: sellerValue?.id }; // add seller from state to values

    try {
      const resp = await axiosInstance.put(
        `/api/protected/customers/contracts/routes?routecode=${routeCode}`,
        routeValues
      );
      if (resp.status === 200) {
        toast({
          variant: "default",
          title: "Ruta actualizada",
          description: "La Ruta ha sido actualizada exitosamente",
        });
        form.reset();
        clearRoute(); // clear store route
        return router.push(
          `/dashboard/customers/contracts/routes?contractname=${contractName}&contractcode=${contractCode}`
        ); // back to all customer contracts
      } else {
        toast({
          variant: "destructive",
          title: "Error al actualizar la ruta",
          description: "Ha ocurrido un error al actualizar la ruta",
        });
      }
    } catch (error: unknown) {
      let errorTitle;
      let errorMessage;

      if (axios.isAxiosError(error) && error.response?.status === 409) {
        errorTitle = "Ruta existente";
        errorMessage = "Esta ruta ya ha sido registrada";
      } else if (axios.isAxiosError(error) && error.response?.status === 400) {
        errorTitle = "Faltan datos requeridos";
        errorMessage = "Por favor complete todos los campos requeridos";
      } else if (axios.isAxiosError(error) && error.response?.status === 404) {
        errorTitle = "Error en la ruta";
        errorMessage = "No se ha encontrado la ruta";
      } else {
        errorTitle = "Error en el servidor";
        errorMessage = "Ha ocurrido un error desconocido al actualizar la ruta";
      }

      toast({
        variant: "destructive",
        title: errorTitle,
        description: errorMessage,
      });
    }
  };

  // update form fields
  useEffect(() => {
    if (route) {
      form.setValue("name", route.name);
      form.setValue("company", String(route.company));
      setSellerValue({ id: route.userId, label: route.seller });
    }
  }, [route, form]);

  //
  // get all sellers to use in the autocomplete
  const getSellers = async () => {
    const { data } = await axiosInstance.get("/api/protected/sellers");
    const sellersData = data.map(
      (seller: { id: number; name: string; lastname: string }) => ({
        label: `${seller.name} ${seller.lastname}`,
        id: seller.id,
      })
    );
    setSellers(sellersData);
  };
  useEffect(() => {
    getSellers();
  }, []);

  // handle autocomplete seller
  const handleSelect = (option: Option | null) => {
    setSellerErrorMessage(false);
    setSellerValue(option);
  };

  // handle by form submit button
  const onSubmitButtonClick = () => {
    if (!sellerValue) {
      setSellerErrorMessage(true);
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
            <h1 className=" text-title text-2xl ">
              Actualice los datos de la ruta
            </h1>
          </div>

          {/* inputs */}
          <div className=" max-sm:w-[90%] sm:w-[500px] mx-auto p-[20px] space-y-5 bg-bg_header rounded border border-border_high/50 ">
            <div className=" ">
              <Label>Contrato:</Label>
              <p className=" text-primary_ text-lg ">{contractName}</p>
            </div>
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Ruta</FormLabel>
                  <FormControl>
                    <Input
                      className=" bg-white "
                      {...field}
                      placeholder="Nombre de la ruta"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* autocomplete */}
            <div className=" mt-2">
              <Autocomplete
                options={sellers}
                label="Vendedor"
                placeholder="Seleccione un vendedor"
                onSelect={handleSelect}
                value={sellerValue}
                error={sellerErrorMessage}
              />
              {sellerErrorMessage && (
                <small className=" text-[#f35949] font-semibold ">
                  Seleccione un vendedor por favor
                </small>
              )}
            </div>

            <FormField
              control={form.control}
              name="company"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Empresa que gestiona los reportes (logo)
                  </FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccione una empresa" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {companies.map((company) => (
                        <SelectItem value={company.value} key={company.value}>
                          {company.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {/* footer form */}
          <div className=" max-sm:left-0 max-md:left-0 md:left-0 lg:left-[240px] fixed bottom-0 right-0 left-[240px] flex justify-between items-center px-[20px] h-[66px] bg-bg_form_footer border-t border-border_form_footer ">
            <div>
              <Button
                type="button"
                variant="secondary"
                onClick={handleCancelRouteEdit}
              >
                <X />
                Cancelar
              </Button>
            </div>
            <div className=" flex items-center space-x-4 ">
              <Button
                type="submit"
                name="save"
                className="w-[150px] bg-primary_ hover:bg-primaryHover "
                onClick={onSubmitButtonClick}
              >
                <PenSquare />
                Actualizar
              </Button>
            </div>
          </div>
        </div>
      </form>
    </Form>
  );
}
