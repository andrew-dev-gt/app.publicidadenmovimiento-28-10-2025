import DailyreportCreateForm from "@/app/components/formsUI/dailyreports/DailyreportCreateForm";
import DailyreportImageUploader from "@/app/components/DailyreportImageUploader";

import axiosInstance from "@/lib/axiosInstance";
import { cookies } from "next/headers";
import Breadcrumb from "@/app/components/breadcrumbs/Breadcrumbs";
import { SessionExpiredAlertModal } from "@/app/components/AlertModals";
import ErrorMessage from "@/app/components/ErrorMessage";
import axios from "axios";
import UpdateReportNamePopover from "@/app/components/report/UpdateReportNamePopover";

async function getReport(reportCode: string) {
  const cookieStore = await cookies();

  const resp = await axiosInstance.get(
    `/api/protected/customers/contracts/routes/report?reportcode=${reportCode}`,
    {
      withCredentials: true,
      headers: {
        Cookie: cookieStore.toString(),
      },
    }
  );
  return resp;
}

export default async function DashboardCustomersContractsRoutesReportPage({
  searchParams,
}: {
  searchParams: Promise<{ reportcode: string }>;
}) {
  const { reportcode } = await searchParams;

  let report = null;
  try {
    const resp = await getReport(reportcode);
    report = resp.data;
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
            title="Error en reporte"
            description="No se ha encontrado el reporte."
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
    <div className=" px-[20px] pb-[20px] w-full h-full ">
      <Breadcrumb />
      <div className=" h-[650px] overflow-x-auto ">
        <div className=" relative flex space-x-3 min-w-[900px] w-full h-full overflow-x-auto ">
          {/* Report details and form to add a new daily report */}
          <div className=" sticky top-0 left-0 p-2 pb-14 h-full w-[250px] bg-bg_header rounded border overflow-y-auto ">
            <ItemDetail
              direction="col"
              label="Cliente"
              text={report.route.contract.customer.name}
            />
            <ItemDetail
              direction="col"
              label="Contrato"
              text={report.route.contract.name}
            />
            <ItemDetail direction="col" label="Ruta" text={report.route.name} />

            {/* Update Report Name */}
            <div className=" mb-3">
              <div className={`flex flex-col mb-1`}>
                <p className=" text-sm font-semibold ">Reporte:</p>
                <div className=" flex items-center justify-between bg-slate-50 p-[2px] border rounded ">
                  <p className=" w-[calc(100%-26px)] text-sm text-subtitle">
                    {report.name}
                  </p>
                  <UpdateReportNamePopover
                    reportId={report?.id}
                    reportName={report?.name}
                  />
                </div>
              </div>
            </div>

            <ItemDetail
              direction="col"
              label="Vendedor"
              text={`${report.route.user.name} ${report.route.user.lastname}`}
            />

            {/* Form to create a new daily report */}
            <DailyreportCreateForm
              dailyreportsLength={report.dailyreport.length} // length of the dailyreports to show the link to the report
              reportCode={report.code} // to use the report code to redirect to the report page
            />
          </div>

          <div className=" p-2 w-full h-[calc(100%-62px)] bg-bg_header rounded  overflow-y-auto border ">
            {/* Image uploader */}
            <DailyreportImageUploader report={report} />
          </div>
        </div>
      </div>
    </div>
  );
}

function ItemDetail({
  label,
  text,
  direction,
}: {
  label: string;
  text: string;
  direction?: "row" | "col";
}) {
  return (
    <div className={`flex flex-${direction} mb-3`}>
      <p className=" text-sm font-semibold ">{label}:</p>
      <p className={` ${direction === "row" && "ml-1"} text-sm text-subtitle `}>
        {text}
      </p>
    </div>
  );
}
