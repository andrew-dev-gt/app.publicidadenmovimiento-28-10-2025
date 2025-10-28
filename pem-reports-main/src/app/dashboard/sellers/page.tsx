// sellers: List
import { cookies } from "next/headers";
import axiosInstance from "@/lib/axiosInstance";
import { SessionExpiredAlertModal } from "@/app/components/AlertModals";
import { DataTable } from "@/app/components/dataTable";
import ErrorMessage from "@/app/components/ErrorMessage";
import {
  sellerColumns,
  sellerColumnsLengthAdmin,
} from "@/app/components/dataTable/sellerColumns";
import axios from "axios";

async function getSellers() {
  const cookieStore = await cookies();

  const resp = await axiosInstance.get("/api/protected/sellers", {
    withCredentials: true,
    headers: {
      Cookie: cookieStore.toString(),
    },
  });
  return resp;
}

export default async function DashboardSellersPage() {
  let users = null;
  try {
    const resp = await getSellers();
    users = resp.data;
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
        columns={sellerColumns}
        data={users}
        inputPlaceholder="Buscar por nombre"
        linkUrl="/dashboard/sellers/new"
        linkText="Crear nuevo vendedor"
        columnsNumber={sellerColumnsLengthAdmin}
      />
    </div>
  );
}
