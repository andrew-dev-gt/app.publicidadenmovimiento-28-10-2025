import { Bar } from "react-chartjs-2";
import { Chart as ChartJS, CategoryScale } from "chart.js";
import { LinearScale, BarElement } from "chart.js";
import { Title, Tooltip, Legend } from "chart.js";

import TemplatePage from "./TemplatePage";
import { DailyReportWithImages } from "@/types/types";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

// para las graficas
const options = {
  responsive: true,
  plugins: {
    legend: {
      position: "top" as const,
    },
  },
};

export default function Page5_TotalImpactPromotion({
  dailyreports,
}: {
  dailyreports: DailyReportWithImages[];
}) {
  return (
    <TemplatePage flex="">
      <TotalBarChart dailyreports={dailyreports} />
    </TemplatePage>
  );
}

// charts report
const TotalBarChart = ({ dailyreports }: { dailyreports: DailyReportWithImages[] }) => {
  interface Totals {
    cars: number;
    persons: number;
    motorcycles: number;
  }

  const totals: Totals = dailyreports.reduce(
    (acc: Totals, item: DailyReportWithImages) => {
      acc.cars += item.stats_cars;
      acc.persons += item.stats_persons;
      acc.motorcycles += item.stats_motorcycles;
      return acc;
    },
    { cars: 0, persons: 0, motorcycles: 0 }
  );

  const data = {
    labels: ["Estadisticas Finales"],
    datasets: [
      {
        label: "Carros",
        data: [totals.cars], // Datos de Carros
        backgroundColor: "rgba(54, 162, 235, 0.6)", // Color para barras de Carros
      },
      {
        label: "Motos",
        data: [totals.motorcycles], // Datos de Motos
        backgroundColor: "rgba(255, 159, 64, 0.6)", // Color para barras de Motos
      },
      {
        label: "Personas",
        data: [totals.persons], // Datos de Personas
        backgroundColor: "rgba(75, 192, 192, 0.6)", // Color para barras de Personas
      },
    ],
  };

  return (
    <div className=" w-full h-full ">
      <div className=" mb-3 text-center ">
        <p className=" text-2xl ">Impacto Total Promoción</p>
        <span className=" text-subtitle ">(Estimado)</span>
      </div>
      <div
        className=" flex items-center justify-center"
        style={{ height: "85%", width: "100%" }}
      >
        <Bar data={data} options={options} />
      </div>
      <div className=" flex justify-around items-center w-[90%] text-sm ">
        <div className=" max-w-[200px] ">
          <strong>Datos totales</strong>
        </div>
        <div className=" flex items-center justify-around w-[calc(100%-200px)] text-center ">
          <div className=" flex space-x-2 ">
            <strong>Carros</strong>
            <p>{totals?.cars.toLocaleString()}</p>
          </div>
          <div className=" flex space-x-2 ">
            <strong>Motos</strong>
            <p>{totals?.motorcycles.toLocaleString()}</p>
          </div>
          <div className=" flex space-x-2 ">
            <strong>Personas</strong>
            <p>{totals?.persons.toLocaleString()}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
