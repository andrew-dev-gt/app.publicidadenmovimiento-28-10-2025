// Customers: List
import { cookies } from "next/headers";
import axiosInstance from "@/lib/axiosInstance";
import { SessionExpiredAlertModal } from "@/app/components/AlertModals";
import { DataTable } from "@/app/components/dataTable";
import ErrorMessage from "@/app/components/ErrorMessage";
import { customerColumns } from "@/app/components/dataTable/customerColumns";
import { customerColumnsLength } from "@/app/components/dataTable/customerColumns";
import Breadcrumb from "@/app/components/breadcrumbs/Breadcrumbs";

async function getCustomers() {
  const cookieStore = await cookies();

  const resp = await axiosInstance.get("/api/protected/customers", {
    withCredentials: true,
    headers: {
      Cookie: cookieStore.toString(),
    },
  });
  return resp;
}

export default async function DashboardCustomersPage() {
  let customers = null;
  try {
    const resp = await getCustomers();
    customers = resp.data;
  } catch (error: unknown) {
    if (typeof error === "object" && error !== null && "status" in error) {
      const status = (error as { status: number }).status;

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
    }
  }

  return (
    <div className=" px-[20px] py-[20px] w-full h-full ">
      <Breadcrumb />
      {/* table */}
      <DataTable
        columns={customerColumns}
        data={customers}
        inputPlaceholder="Buscar por nombre"
        linkUrl="/dashboard/customers/new"
        linkText="Crear nuevo cliente"
        columnsNumber={customerColumnsLength}
      />
    </div>
  );
}
