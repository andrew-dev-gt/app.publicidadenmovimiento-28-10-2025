import { format } from "date-fns";
import TemplatePage from "./TemplatePage";
import { DailyReportWithImages } from "@/types/types";

export default function Page4_TotalImpactDataPromotionPerDay({
  dailyreport,
}: {
  dailyreport: DailyReportWithImages[];
}) {
  return (
    <TemplatePage flex=" flex flex-col justify-center ">
      <div className=" mb-4 h[50px] text-center ">
        <p className=" text-3xl ">Datos totales de impacto Promoción por día</p>
        <span className=" text-subtitle ">(Estimado)</span>
      </div>
      <div className="flex justify-center items-center h-auto ">
        <div className=" flex justify-between items-start gap-4 w-full min-h-[70vh] ">
          <table className=" w-1/2 bg-slate-100 ">
            <thead>
              <tr className=" [&_th]:py-2 [&>th]:text-center border border-white [&>th]:border-2 [&>th]:border-white ">
                <th>Día</th>
                <th>Localidad</th>
                <th>Carros</th>
                <th>Motos</th>
                <th>Personas</th>
              </tr>
            </thead>

            <tbody>
              {dailyreport
                .slice(0, dailyreport.length / 2 + 1)
                .map((report: DailyReportWithImages) => (
                  <tr
                    key={report.id}
                    className=" border border-white [&>td]:h-[40px] [&>td]:text-center [&>td]:border-2 [&>td]:border-white "
                  >
                    <td>{format(new Date(report?.date), "dd/MM/yyyy")}</td>
                    <td>{report?.location}</td>
                    <td>{report?.stats_cars}</td>
                    <td>{report?.stats_motorcycles}</td>
                    <td>{report?.stats_persons}</td>
                  </tr>
                ))}
            </tbody>
          </table>
          {dailyreport.length > 1 && (
            <table className=" w-1/2 bg-slate-100 ">
              <thead>
                <tr className=" [&_th]:py-2 [&>th]:text-center border border-white [&>th]:border-2 [&>th]:border-white ">
                  <th>Día</th>
                  <th>Localidad</th>
                  <th>Carros</th>
                  <th>Motos</th>
                  <th>Personas</th>
                </tr>
              </thead>

              <tbody>
                {dailyreport
                  .slice(dailyreport.length / 2 + 1)
                  .map((dailyreport: DailyReportWithImages) => (
                    <tr
                      key={dailyreport.id}
                      className=" [&>td]:h-[40px] border border-white [&>td]:text-center [&>td]:border-2 [&>td]:border-white "
                    >
                      <td>
                        {format(new Date(dailyreport?.date), "dd/MM/yyyy")}
                      </td>
                      <td>{dailyreport?.location}</td>
                      <td>{dailyreport?.stats_cars}</td>
                      <td>{dailyreport?.stats_motorcycles}</td>
                      <td>{dailyreport?.stats_persons}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </TemplatePage>
  );
}
