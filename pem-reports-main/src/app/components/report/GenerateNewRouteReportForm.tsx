"use client";
import { useState } from "react";
import axiosInstance from "@/lib/axiosInstance";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";

import { Input } from "@/components/ui/input";
import { Popover, PopoverTrigger } from "@/components/ui/popover";
import { PopoverContent } from "@/components/ui/popover";
import { companies } from "@/constants";
import { PdfIcon } from "@/app/components/Icons/Icons";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useBreadcrumbStore } from "@/stores/breadcrumbs.store";
import axios from "axios";
import { RouteFullType } from "@/types/types";

export default function GenerateNewRouteReportForm({
  route,
}: {
  route: RouteFullType;
}) {
  const [reportName, setReportName] = useState<string | null>(null);
  const [reportError, setReportError] = useState<boolean>(false);

  const { removeUrl } = useBreadcrumbStore();

  const router = useRouter();
  const { toast } = useToast();

  const handleCreateReport = async () => {
    if (!reportName) {
      return setReportError(true);
    }
    try {
      const reportData = { name: reportName };
      const resp = await axiosInstance.post(
        `/api/protected/customers/contracts/routes/report?routecode=${route.code}`,
        reportData
      );
      if (resp.status === 201) {
        toast({
          title: "Reporte creado",
          description: "El reporte se ha creado correctamente",
        });
        setReportError(false);

        removeUrl(3); // remove the report page (current page) from the breadcrumbs

        // redirect to the report page (to can update the report)
        return router.push(
          `/dashboard/customers/contracts/routes/report/update?reportcode=${resp.data.reportCode}`
        );
      }
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 400) {
          return toast({
            title: "Error: reporte existente",
            description: "Cada ruta puede tener un reporte único",
            variant: "destructive",
          });
        } else if (error.response?.status === 500) {
          toast({
            title: "Error al crear el reporte",
            description: "Ha habido un error al crear el reporte",
            variant: "destructive",
          });
        }
      }
    }
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button className=" bg-primary_ hover:bg-primaryHover ">
          <PdfIcon /> Empezar reporte
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80">
        <div className="grid gap-4">
          <div className="space-y-2">
            <h4 className="font-medium leading-none">Detalles del reporte</h4>
            <div className="text-sm text-muted-foreground">
              <ItemDetail
                label="Cliente"
                text={route.contract.customer.name}
                direction="row"
              />
              <ItemDetail
                label="Contrato"
                text={route.contract.name}
                direction="row"
              />
              <ItemDetail label="Ruta" text={route.name} direction="row" />
              <ItemDetail
                label="Vendedor"
                text={`${route.user.name} ${route.user.lastname}`}
                direction="row"
              />
              <div className=" my-2">
                <h4 className=" mb-1 font-bold leading-none">
                  Empresa que gestiona
                </h4>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={
                    route.company === companies[0].value
                      ? "/logo-pem.png"
                      : "/logo-publiest.png"
                  }
                  alt={route.company + " logo"}
                  className=" w-[200px] h-auto "
                />
              </div>
              <div>
                <Label>Nombre del reporte</Label>
                <Input
                  type="text"
                  placeholder={`Ej: ${route.name.replace(" ", "")}`}
                  value={reportName || ""}
                  onChange={(e) => setReportName(e.target.value)}
                  className=" mt-1"
                />
                {reportError && (
                  <span className=" text-red-400">
                    Ingrese un nombre para el reporte
                  </span>
                )}
                <Button
                  onClick={handleCreateReport}
                  type="button"
                  className=" mt-2 "
                >
                  Generar reporte
                </Button>
              </div>
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

function ItemDetail({
  label,
  text,
  direction,
}: {
  label: string;
  text: string;
  direction?: "row" | "column";
}) {
  return (
    <div className={`flex ${direction}`}>
      <p className=" font-semibold ">{label}:</p>
      <p className={` ${direction === "row" && "ml-1"} text-subtitle `}>
        {text}
      </p>
    </div>
  );
}
