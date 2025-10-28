import { Bar } from "react-chartjs-2";
import { Chart as ChartJS, CategoryScale } from "chart.js";
import { LinearScale, BarElement } from "chart.js";
import { Title, Tooltip, Legend } from "chart.js";

import TemplatePage from "./TemplatePage";
import { DailyReportWithImages } from "@/types/types";
import dayjs from "dayjs";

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
  scales: {
    x: {
      ticks: {
        autoSkip: false,
        maxRotation: 90,
        minRotation: 90,
      },
    },
  },
};

export default function Page3_DailyImpactVallaTruck({
  dailyreports,
}: {
  dailyreports: DailyReportWithImages[];
}) {
  // Ordenar de forma ascendente (de más antigua a más reciente)
  dailyreports.sort((a: DailyReportWithImages, b: DailyReportWithImages) => {
    const dateA = new Date(a.date);
    const dateB = new Date(b.date);
    return dateA.getTime() - dateB.getTime();
  });

  return (
    <TemplatePage flex=" flex flex-col justify-center py-[40px] overflow-hidden ">
      <div className=" mb-3 text-center ">
        <p className=" text-3xl ">Impacto Diario Camión Valla</p>
        <span className=" text-subtitle ">(Estimado)</span>
      </div>
      <div style={{ padding: "0 50px" }} className="">
        <DailyBarChart dailyreports={dailyreports} />
      </div>
    </TemplatePage>
  );
}

// charts report
const DailyBarChart = ({
  dailyreports,
}: {
  dailyreports: DailyReportWithImages[];
}) => {
  const totals = dailyreports.reduce(
    (
      acc: {
        cars: number[];
        persons: number[];
        motorcycles: number[];
        location: string[][];
      },
      item: DailyReportWithImages
    ) => {
      acc.cars.push(item.stats_cars);
      acc.persons.push(item.stats_persons);
      acc.motorcycles.push(item.stats_motorcycles);
      acc.location.push([
        limitarTexto(item.location),
        dayjs(item.date).format("DD/MM/YYYY"),
      ]);
      return acc;
    },
    { cars: [], persons: [], motorcycles: [], location: [] }
  );

  const data = {
    labels: totals.location,
    datasets: [
      {
        label: "Carros",
        data: totals.cars, // Datos de Carros
        backgroundColor: "rgba(54, 162, 235, 0.6)", // Color para barras de Carros
      },
      {
        label: "Motos",
        data: totals.motorcycles, // Datos de Motos
        backgroundColor: "rgba(255, 159, 64, 0.6)", // Color para barras de Motos
      },
      {
        label: "Personas",
        data: totals.persons, // Datos de Personas
        backgroundColor: "rgba(75, 192, 192, 0.6)", // Color para barras de Personas
      },
    ],
  };

  return <Bar data={data} options={options} />;
};

function limitarTexto(texto: string) {
  const LIMITE_CARACTERES = 15;
  if (texto.length > LIMITE_CARACTERES) {
    return texto.substring(0, LIMITE_CARACTERES) + "...";
  }
  return texto;
}
