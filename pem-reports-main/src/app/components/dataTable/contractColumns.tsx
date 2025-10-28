"use client";
export const dynamic = 'force-dynamic'

import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import {
  Grid2X2Plus,
  MoreHorizontal,
  SquarePen,
  Trash2Icon,
} from "lucide-react";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { DropdownMenuContent } from "@/components/ui/dropdown-menu";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { DropdownMenuLabel } from "@/components/ui/dropdown-menu";
import { DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useRouter, useSearchParams } from "next/navigation";
import clsx from "clsx";
import dayjs from "dayjs";
import { useContractStore } from "@/stores/contracts.store";
import { PathsIcon } from "../Icons/Icons";

export type Contract = {
  id: number;
  code: string;
  name: string;
  representative: string;
  routes: []; // TODO: Definir el tipo de reporte ( Type Reports[])
  startDate: Date;
  endDate: Date;
};

export const contractColumns: ColumnDef<Contract>[] = [
  {
    header: "Nombre",
    accessorKey: "name",
    cell: ({ row }) => {
      const data = row.original;
      return (
        <div className=" max-w-[200px] truncate ">
          <span className=" w-[200px] overflow-hidden text-ellipsis whitespace-nowrap text-black ">
            {data.name}
          </span>
        </div>
      );
    },
  },
  {
    header: "Fecha de incio",
    accessorKey: "startDate",
    cell: ({ row }) => {
      const data = row.original;
      return (
        <div className="">
          <span
            className={clsx("text-sm", data ? "text-black" : "text-gray-500")}
          >
            {dayjs(data.startDate).format("DD/MM/YYYY")}
          </span>
        </div>
      );
    },
  },
  {
    header: "Fecha de fin",
    accessorKey: "endDate",
    cell: ({ row }) => {
      const data = row.original;
      return (
        <div className="">
          <span
            className={clsx("text-sm", data ? "text-black" : "text-gray-500")}
          >
            {dayjs(data.endDate).format("DD/MM/YYYY")}
          </span>
        </div>
      );
    },
  },
  {
    header: "Rutas",
    accessorKey: "routes",
    cell: ({ row }) => {
      const data = row.original;
      return (
        <div className="">
          <span
            className={clsx("text-sm", data ? "text-black" : "text-gray-500")}
          >
            {data.routes.length}
          </span>
        </div>
      );
    },
  },
  {
    id: "actions",
    header: "Acciones",
    cell: ({ row }) => <ContractActions row={row} />,
  },
];

// Crea un componente separado para las acciones
const ContractActions = ({ row }: { row: { original: Contract } }) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const customerCode = searchParams.get("customerCode");

  return (
    <div className="flex justify-center">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8">
            <span className="sr-only">Open menu</span>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Acciones Usuarios</DropdownMenuLabel>
          <DropdownMenuItem
            className="cursor-pointer"
            onClick={() => {
              useContractStore.getState().setContract(row.original);
              router.push(
                `/dashboard/customers/contracts/update?contractCode=${
                  row.original.code
                }&customercode=${searchParams.get("customerCode")}`
              );
            }}
          >
            <SquarePen />
            Actualizar contrato
          </DropdownMenuItem>
          <DropdownMenuItem
            className="cursor-pointer text-red-500 hover:!text-red-600"
            onClick={() =>
              router.push(
                `/dashboard/customers/contracts/delete?contractCode=${row.original.code}&customerCode=${customerCode}`
              )
            }
          >
            <Trash2Icon />
            Eliminar contrato
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="cursor-pointer"
            onClick={() => {
              if (row.original.routes.length > 0) {
                router.push(
                  `/dashboard/customers/contracts/routes?contractname=${row.original.name}&contractcode=${row.original.code}`
                );
              } else {
                router.push(
                  `/dashboard/customers/contracts/routes/new?contractname=${row.original.name}&contractcode=${row.original.code}`
                );
              }
            }}
          >
            {row.original.routes.length > 0 ? (
              <>
                <PathsIcon />
                Ver rutas
              </>
            ) : (
              <>
                <Grid2X2Plus />
                Crear ruta
              </>
            )}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};

export const contractColumnsLength: number = contractColumns.length;