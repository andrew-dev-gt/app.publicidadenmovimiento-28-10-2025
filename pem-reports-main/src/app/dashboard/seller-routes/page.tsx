import { SessionExpiredAlertModal } from "@/app/components/AlertModals";
import { DataTable } from "@/app/components/dataTable";
import {
  sellerRoutesColumns,
  sellerRoutesColumnsLength,
} from "@/app/components/dataTable/sellerRoutesColumns";
import ErrorMessage from "@/app/components/ErrorMessage";
import axiosInstance from "@/lib/axiosInstance";
import axios from "axios";
import { cookies } from "next/headers";

async function getSellerRoutes(sellerId: string) {
  const cookieStore = await cookies();

  const resp = await axiosInstance.get(
    `/api/protected/seller-routes?sellerId=${sellerId}`,
    {
      withCredentials: true,
      headers: {
        Cookie: cookieStore.toString(),
      },
    }
  );
  return resp;
}

export default async function DashboardSellerRoutesPage({
  searchParams,
}: {
  searchParams: Promise<{ sellerId: string }>;
}) {
  const { sellerId } = await searchParams;
  let routes = null;
  try {
    const resp = await getSellerRoutes(sellerId);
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
            description="No se encontraron rutas para este vendedor"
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
      {/* table */}
      <DataTable
        columns={sellerRoutesColumns}
        data={routes}
        inputPlaceholder="Buscar por nombre"
        linkUrl="/dashboard/customers/new"
        linkText="Crear nuevo cliente"
        showCreateButton={false}
        columnsNumber={sellerRoutesColumnsLength}
      />
    </div>
  );
}
