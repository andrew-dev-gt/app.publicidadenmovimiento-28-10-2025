// USERS: List
import axios from "axios";
import { cookies } from "next/headers";
import axiosInstance from "@/lib/axiosInstance";
import { SessionExpiredAlertModal } from "@/app/components/AlertModals";
import { userColumns } from "@/app/components/dataTable/userColumns";
import { DataTable } from "@/app/components/dataTable";
import ErrorMessage from "@/app/components/ErrorMessage";

async function getUsers() {
  const cookieStore = await cookies();

  const resp = await axiosInstance.get("/api/protected/users", {
    withCredentials: true,
    headers: {
      Cookie: cookieStore.toString(),
    },
  });
  return resp;
}

export default async function DashboardUsersPage() {
  let users = null;
  try {
    const resp = await getUsers();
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
        columns={userColumns}
        data={users}
        inputPlaceholder="Buscar por nombre"
        linkUrl="/dashboard/users/new"
        linkText="Crear nuevo cliente"
        columnsNumber={userColumns.length}
      />
    </div>
  );
}
