"use client";
import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, SquarePen } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
} from "@/components/ui/dropdown-menu";
import {
  DropdownMenuItem,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import {
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useRouter } from "next/navigation";
import clsx from "clsx";
import { useCustomerStore } from "@/stores/customer.store";
import { ContractPlusIcon, ContractsIcon } from "../Icons/Icons";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export type Customer = {
  id: number;
  code: string;
  name: string;
  representative: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  active: boolean;
  contractNumber: number;
  contracts: []; // TODO: Definir el tipo de contrato ( Type Contracts[])
  createdAt: Date;
  updatedAt: Date;
};

export const customerColumns: ColumnDef<Customer>[] = [
  {
    header: "Nombre",
    accessorKey: "name",
    cell: ({ row }) => {
      const data = row.original;
      return (
        <div className=" max-w-[200px] ">
          <span className=" w-[200px] overflow-hidden text-ellipsis whitespace-nowrap text-black ">
            {data.name}
          </span>
        </div>
      );
    },
  },
  {
    header: "Representante",
    accessorKey: "representative",
    cell: ({ row }) => {
      const data = row.original;
      return (
        <div className=" max-w-[200px] ">
          <span
            className={clsx(
              "text-sm",
              data.representative ? "text-black" : "text-gray-500"
            )}
          >
            {data.representative ? data.representative : "Sin representante"}
          </span>
        </div>
      );
    },
  },
  {
    header: "Email",
    accessorKey: "email",
  },
  {
    header: "Teléfono",
    accessorKey: "phone",
    cell: ({ row }) => {
      const data = row.original;
      return (
        <div className="">
          <span
            className={clsx(
              "text-sm",
              data.phone ? "text-black" : "text-gray-500"
            )}
          >
            {data.phone ? data.phone : "Sin teléfono"}
          </span>
        </div>
      );
    },
  },
  {
    header: "Ciudad",
    accessorKey: "city",
    cell: ({ row }) => {
      const data = row.original;
      return (
        <div className="">
          <span
            className={clsx(
              "text-sm",
              data.city ? "text-black" : "text-gray-500"
            )}
          >
            {data.city ? data.city : "Sin ciudad"}
          </span>
        </div>
      );
    },
  },
  {
    header: "Dirección",
    accessorKey: "address",
    cell: ({ row }) => {
      const data = row.original;
      return (
        <div className=" max-w-[180px] truncate ">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <span
                  className={clsx(
                    "text-sm",
                    data.address ? "text-black" : "text-gray-500"
                  )}
                >
                  {data.address ? data.address : "Sin dirección"}
                </span>
              </TooltipTrigger>
              <TooltipContent>
                <span>{data.address}</span>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      );
    },
  },
  {
    header: "Contratos",
    accessorKey: "contractNumber",
    cell: ({ row }) => {
      const data = row.original;
      return (
        <div className="">
          <span>{data.contracts.length}</span>
        </div>
      );
    },
  },
  {
    header: "Estado",
    accessorKey: "active",
    cell: ({ row }) => {
      const data = row.original;
      return (
        <div
          className={clsx(
            "flex items-center justify-center h-[24px] text-sm px-1 rounded-md",
            data.active && "bg-[#E1F8D0] text-[#428416]",
            !data.active && "bg-[#F8E1D0] text-[#846516]"
          )}
        >
          <span>{data.active ? "Activo" : "Inactivo"}</span>
        </div>
      );
    },
  },
  {
    id: "actions",
    header: "Acciones",
    cell: ({ row }) => <CustomerActions row={row} />,
  },
];

const CustomerActions = ({ row }: { row: { original: Customer } }) => {
  const router = useRouter();
  return (
    <div className=" flex justify-center ">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8">
            <span className="sr-only">Open menu</span>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Acciones Clientes</DropdownMenuLabel>
          <DropdownMenuItem
            className="cursor-pointer"
            onClick={() => {
              useCustomerStore.getState().setCustomer(row.original);
              router.push("/dashboard/customers/update");
            }}
          >
            <SquarePen />
            Actualizar cliente
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="cursor-pointer"
            onClick={() => {
              // Si el usuario tiene contratos, redirige a la página de contratos
              if (row.original.contracts.length > 0) {
                router.push(
                  `/dashboard/customers/contracts?customerCode=${row.original.code}`
                );
              }
              // Si el usuario no tiene contratos, redirige a la página de creación de contratos
              else {
                router.push(
                  `/dashboard/customers/contracts/new?customerCode=${row.original.code}`
                );
              }
            }}
          >
            {/* Si el usuario tiene contratos, redirige a la página de contratos, sino a la página de creación de contratos */}
            {row.original.contracts.length > 0 ? (
              <>
                <ContractsIcon />
                Ver contratos ({row.original.contracts.length})
              </>
            ) : (
              <>
                <ContractPlusIcon />
                Crear contrato
              </>
            )}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};

export const customerColumnsLength: number = customerColumns.length;
