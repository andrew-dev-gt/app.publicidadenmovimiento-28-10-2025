import { Label } from "@/components/ui/label";
import { FileWarning } from "lucide-react";

import axiosInstance from "@/lib/axiosInstance";
import { cookies } from "next/headers";
import GenerateNewRouteReportForm from "@/app/components/report/GenerateNewRouteReportForm";
import Breadcrumb from "@/app/components/breadcrumbs/Breadcrumbs";
import { SessionExpiredAlertModal } from "@/app/components/AlertModals";
import ErrorMessage from "@/app/components/ErrorMessage";
import axios from "axios";

async function getRouteByCode(routeCode: string) {
  const cookieStore = await cookies();

  const resp = await axiosInstance.get(
    `/api/protected/customers/contracts/routes/${routeCode}`,
    {
      withCredentials: true,
      headers: {
        Cookie: cookieStore.toString(),
      },
    }
  );
  return resp;
}

export default async function DashboardCustomersContractsRoutesReportGeneratePage({
  searchParams,
}: {
  searchParams: Promise<{ routecode: string }>;
}) {
  let route = null;
  const { routecode } = await searchParams;
  try {
    const { data } = await getRouteByCode(routecode);
    route = data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      const status = error.response.status;

      if (status === 401) {
        return <SessionExpiredAlertModal open={true} />;
      } else if (status === 500) {
        return (
          <ErrorMessage
            title="Error en el servidor"
            description="Ha habido un error al cargar los datos"
          />
        );
      } else if (status === 404) {
        return (
          <ErrorMessage
            title="No se encontró la Ruta"
            description="No se encontró Ruta para generar el reporte"
          />
        );
      } else if (status === 400) {
        return (
          <ErrorMessage
            title="Vendedor no encontrado"
            description="No se encontró el vendedor especificado"
          />
        );
      }
    } else {
      return (
        <ErrorMessage
          title="Error desconocido"
          description="Ocurrió un error inesperado"
        />
      );
    }
  }

  return (
    <div className=" px-[20px] py-[20px] w-full h-full ">
      <div className="overflow-x-auto">
        <div className=" w-[500px] overflow-x-auto ">
          <Breadcrumb />
        </div>
      </div>
      <div className="flex flex-col items-center justify-center w-full h-full ">
        <div className=" max-ms:w-[90%] md:w-[550px] flex flex-col items-center justify-center p-4 space-y-4 h-[200px] bg-bg_header rounded-lg border ">
          <div className=" flex items-center justify-center ">
            <div className=" pr-4 w-[50px] h-[50px] flex items-center justify-center">
              <FileWarning />{" "}
            </div>
            <div>
              <Label className=" text-lg text-black ">Reporte de ruta</Label>
              <p className=" mb-4 text-subtitle">
                Esta ruta actualmente no cuenta con un reporte. Para empezar un
                reporte por favor haga click en el botón de abajo
              </p>
              {/* Popover to start a report */}
              <GenerateNewRouteReportForm route={route} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
