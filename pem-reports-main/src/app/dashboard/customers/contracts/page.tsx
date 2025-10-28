// Customers > Contracts: List
import { cookies } from "next/headers";
import axiosInstance from "@/lib/axiosInstance";
import { SessionExpiredAlertModal } from "@/app/components/AlertModals";
import { DataTable } from "@/app/components/dataTable";
import ErrorMessage from "@/app/components/ErrorMessage";
import {
  contractColumns,
  contractColumnsLength,
} from "@/app/components/dataTable/contractColumns";
import Breadcrumb from "@/app/components/breadcrumbs/Breadcrumbs";
import axios from "axios";

async function getContracts(customerCode: string) {
  const cookieStore = await cookies();

  const resp = await axiosInstance.get(
    `/api/protected/customers/contracts?customerCode=${customerCode}`,
    {
      withCredentials: true,
      headers: {
        Cookie: cookieStore.toString(),
      },
    }
  );
  return resp;
}

export default async function DashboardCustomersContractsPage({
  searchParams,
}: {
  searchParams: Promise<{ customerCode: string }>;
}) {
  const { customerCode } = await searchParams;
  let contracts = null;
  try {
    const resp = await getContracts(customerCode);
    contracts = resp.data;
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
            title="No se encontraron contratos"
            description="No se encontraron contratos para este cliente"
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
        columns={contractColumns}
        data={contracts}
        inputPlaceholder="Buscar por nombre"
        linkUrl={`/dashboard/customers/contracts/new?customerCode=${customerCode}`}
        linkText="Crear nuevo contrato"
        columnsNumber={contractColumnsLength}
      />
    </div>
  );
}
