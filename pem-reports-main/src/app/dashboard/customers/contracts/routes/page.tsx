// Customers > Contracts: List
import { cookies } from "next/headers";
import axiosInstance from "@/lib/axiosInstance";
import { SessionExpiredAlertModal } from "@/app/components/AlertModals";
import { DataTable } from "@/app/components/dataTable";
import ErrorMessage from "@/app/components/ErrorMessage";
import Breadcrumb from "@/app/components/breadcrumbs/Breadcrumbs";
import { routesColumns, routesColumnsLength } from "@/app/components/dataTable/routesColumns";
import axios from "axios";

async function getRoutes(contractCode: string) {
  const cookieStore = await cookies();

  const resp = await axiosInstance.get(
    `/api/protected/customers/contracts/routes?contractcode=${contractCode}`,
    {
      withCredentials: true,
      headers: {
        Cookie: cookieStore.toString(),
      },
    }
  );
  return resp;
}

export default async function DashboardCustomersContractsRoutesPage({
  searchParams,
}: {
  searchParams: Promise<{ contractcode: string; contractname: string }>;
}) {
  const { contractcode, contractname } = await searchParams;

  let routes = null;
  try {
    const resp = await getRoutes(contractcode);
    routes = resp.data;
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
            title="No se encontraron rutas"
            description="No se encontraron rutas para este contrato"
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
      <Breadcrumb />
      {/* table */}
      <DataTable
        columns={routesColumns}
        data={routes}
        inputPlaceholder="Buscar por nombre"
        linkUrl={`/dashboard/customers/contracts/routes/new?contractname=${contractname}&contractcode=${contractcode}`}
        linkText="Crear nueva ruta"
        columnsNumber={routesColumnsLength}
      />
    </div>
  );
}
