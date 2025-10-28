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
import { Plus, Save, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Label } from "@/components/ui/label";
import { Select, SelectContent } from "@/components/ui/select";
import { SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { routesSchema } from "@/schemas/routes.schema";
import Autocomplete, { Option } from "../../Autocomplete";
import { companies } from "@/constants";
import axios from "axios";
import { getButtonSubmitterName } from "@/lib/getButtonSubmitterName";

const defaultFormValues = {
  name: "",
  company: "", // Who company manages the route reports (for logo purposes)
};

export default function RoutesCreateForm() {
  type RouteFormType = z.infer<typeof routesSchema>;
  // sellers list
  const [sellers, setSellers] = useState([]);
  // seller state value
  const [sellerValue, setSellerValue] = useState<Option | null>(null);
  const [sellerErrorMessage, setSellerErrorMessage] = useState<boolean>(false);

  const params = useSearchParams();
  const contractCode = params.get("contractcode");
  const contractName = params.get("contractname");

  const form = useForm<RouteFormType>({
    resolver: zodResolver(routesSchema),
    defaultValues: defaultFormValues,
  });

  const router = useRouter();
  const { toast } = useToast();

  // create new route
  const onSubmit = async (
    values: RouteFormType,
    e?: React.BaseSyntheticEvent
  ) => {
    if (sellerErrorMessage) {
      return;
    }

    const buttonName = e ? getButtonSubmitterName(e) : "save"; // to know which button submitter was clicked

    const routeValues = { ...values, sellerId: sellerValue?.id }; // add seller from state to values

    try {
      const resp = await axiosInstance.post(
        `/api/protected/customers/contracts/routes?contractcode=${contractCode}`,
        routeValues
      );
      if (resp.status === 201) {
        toast({
          variant: "default",
          title: "Ruta creada",
          description: "La Ruta ha sido creada exitosamente",
        });
        form.reset();
        if (buttonName === "save-and-create") {
          setSellerValue(null);
          return;
        }
        return router.push(
          `/dashboard/customers/contracts/routes?contractname=${contractName}&contractcode=${contractCode}`
        ); // back to all customer contracts
      } else {
        toast({
          variant: "destructive",
          title: "Error al crear la ruta",
          description: "Ha ocurrido un error al crear la ruta",
        });
      }
    } catch (error: unknown) {
      let errorMessage = "Ha ocurrido un error al crear la ruta";
      let errorTitle = "Error en el servidor";

      if (axios.isAxiosError(error) && error.response?.status === 409) {
        errorMessage = "Esta ruta ya ha sido registrada";
        errorTitle = "Ruta existente";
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
              Ingrese los datos de la ruta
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
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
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
          <div className=" max-sm:left-0 max-md:left-0 md:left-0 lg:left-[240px] fixed bottom-0 right-0 flex justify-between items-center px-[20px] h-[66px] bg-bg_form_footer border-t border-border_form_footer ">
            <div>
              <Button variant="secondary" onClick={() => router.back()}>
                <X />
                Cancelar
              </Button>
            </div>
            <div className=" flex items-center space-x-4 ">
              <Button
                type="submit"
                name="save-and-create"
                variant={"ghost"}
                className=" max-sm:hidden w-[200px] border text-primary_ border-border_primary hover:text-primaryHover hover:border-primaryHover !bg-transparent "
                onClick={onSubmitButtonClick}
              >
                <Plus />
                Guardar y crear nuevo
              </Button>
              <Button
                type="submit"
                name="save"
                className="w-[150px] bg-primary_ hover:bg-primaryHover "
                onClick={onSubmitButtonClick}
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
