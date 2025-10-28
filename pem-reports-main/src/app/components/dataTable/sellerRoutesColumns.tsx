"use client";
import { ColumnDef } from "@tanstack/react-table";
import { buttonVariants } from "@/components/ui/button";
import { ExternalLinkIcon } from "lucide-react";
import clsx from "clsx";
import { format } from "date-fns";

export type Routes = {
  id: number;
  code: string;
  name: string;
  contractName: string;
  contractCode: string;
  customerName: string;
  reports: [] | { code: string; updatedAt: Date }[];
  createdAt: Date;
  updatedAt: Date;
};

// * This are the columns for the seller routes table by the Vendedor rol

export const sellerRoutesColumns: ColumnDef<Routes>[] = [
  {
    header: "Nombre cliente",
    accessorKey: "customerName",
    // cell: ({ row }) => {
    //   const data = row.original;
    //   return (
    //     <div className=" w-[200px] ">
    //       <span className=" w-[200px] overflow-hidden text-ellipsis whitespace-nowrap text-black ">
    //         {data.customerName}
    //       </span>
    //     </div>
    //   );
    // },
  },
  {
    header: "Contrato",
    accessorKey: "contractName",
    cell: ({ row }) => {
      const data = row.original;
      return (
        <div className=" text-start ">
          <span>{data.contractName}</span>
        </div>
      );
    },
  },
  {
    header: "Ruta",
    accessorKey: "name",
    // cell: ({ row }) => {
    //   const data = row.original;
    //   return (
    //     <div className="">
    //       <span className={clsx("text-sm")}>{data.name}</span>
    //     </div>
    //   );
    // },
  },
  {
    header: "Inicio de ruta",
    accessorKey: "createdAt",
    cell: ({ row }) => {
      const data = row.original;
      return (
        <div className="">
          <span className={clsx("text-sm")}>
            {format(new Date(data.createdAt), "dd/MM/yyyy")}
          </span>
        </div>
      );
    },
  },
  {
    header: "Actualización de reporte",
    accessorKey: "updatedAt",
    cell: ({ row }) => {
      const data = row.original;
      return (
        <div className="">
          <p className={clsx("text-sm")}>
            {data.reports[0]?.updatedAt ? (
              format(new Date(data.reports[0]?.updatedAt), "dd/MM/yyyy")
            ) : (
              <span className=" text-subtitle/80">Sin actualización</span>
            )}
          </p>
        </div>
      );
    },
  },
  {
    id: "actions",
    header: "Reporte de ruta",
    cell: ({ row }) => {
      return (
        <>
          {row.original.reports.length > 0 ? (
            <a
              href={"/reports?reportcode=" + row.original.reports[0].code}
              className={buttonVariants({ variant: "ghost" })}
              target="_blank"
              rel="noreferrer"
            >
              Ver reporte <ExternalLinkIcon className="w-4 h-4 " />
            </a>
          ) : (
            <span className=" text-subtitle/80">Aún no hay reporte.</span>
          )}
        </>
      );
    },
  },
];

export const sellerRoutesColumnsLength: number = sellerRoutesColumns.length;