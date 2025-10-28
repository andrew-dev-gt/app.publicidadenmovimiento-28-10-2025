"use client";
import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { ExternalLinkIcon, SquarePen, Trash2Icon } from "lucide-react";
import { MoreHorizontal, PlusSquare } from "lucide-react";
import { DropdownMenuContent } from "@/components/ui/dropdown-menu";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { DropdownMenuLabel } from "@/components/ui/dropdown-menu";
import { DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { useRouter } from "next/navigation";
import clsx from "clsx";
import { companies } from "@/constants";
import { useRouteStore } from "@/stores/routes.store";
import { UpdateReportIcon } from "../Icons/Icons";
import { Tooltip, TooltipProvider } from "@/components/ui/tooltip";
import { TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { DropdownMenuGroup } from "@radix-ui/react-dropdown-menu";

export type Route = {
  id: number;
  code: string;
  name: string; // name of the route
  contractName: string;
  contractCode: string;
  reports: [] | { code: string; name: string }[]; // TODO: Definir el tipo de reporte ( Type Reports[])
  company: string;
  seller: string;
  userId: number; // seller id
};

export const routesColumns: ColumnDef<Route>[] = [
  {
    header: "Nombre de la ruta",
    accessorKey: "name",
    cell: ({ row }) => {
      const data = row.original;
      return (
        <div className=" max-w-[200px] truncate ">
          <span className=" text-black ">{data.name}</span>
        </div>
      );
    },
  },
  {
    header: "Vendedor",
    accessorKey: "seller",
    cell: ({ row }) => {
      const data = row.original;
      return (
        <div className=" max-w-[200px] truncate ">
          <span className=" w-full text-black ">{data.seller}</span>
        </div>
      );
    },
  },
  {
    header: "Nombre del contrato",
    accessorKey: "contractName",
    cell: ({ row }) => {
      const data = row.original;
      return (
        <div className="">
          <span
            className={clsx("text-sm", data ? "text-black" : "text-gray-500")}
          >
            {data.contractName}
          </span>
        </div>
      );
    },
  },
  {
    header: "Empresa que gestiona",
    accessorKey: "company",
    cell: ({ row }) => {
      const data = row.original;
      return (
        <div className=" max-w-[150px] truncate ">
          <span
            className={clsx(
              " py-1 px-2 text-white text-sm rounded-md ",
              data.company === companies[0].name // [0] => PEM
                ? "bg-primary_"
                : "bg-cnp_color"
            )}
          >
            {data.company}
          </span>
        </div>
      );
    },
  },
  {
    header: "Nombre del reporte",
    accessorKey: "reportName",
    cell: ({ row }) => {
      const data = row.original;
      return (
        <div className=" w-[200px] truncate ">
          {data.reports[0] ? (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <span className={"text-sm text-black"}>
                    {data.reports[0]?.name}
                  </span>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{data.reports[0]?.name}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          ) : (
            <span className=" text-subtitle">Sin reporte</span>
          )}
        </div>
      );
    },
  },
  {
    id: "actions",
    header: "Acciones",
    cell: ({ row }) => <RouteActions row={row} />,
  },
];

const RouteActions = ({ row }: { row: { original: Route } }) => {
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
          <DropdownMenuLabel>Rutas</DropdownMenuLabel>
          {/* update a route */}
          <DropdownMenuItem
            className="cursor-pointer"
            onClick={() => {
              useRouteStore.getState().setRoute(row.original);
              router.push(
                `/dashboard/customers/contracts/routes/update?routecode=${row.original.code}&contractname=${row.original.contractName}&contractcode=${row.original.contractCode}`
              );
            }}
          >
            <SquarePen />
            Actualizar ruta
          </DropdownMenuItem>
          <DropdownMenuSeparator />

          <DropdownMenuGroup>
            <DropdownMenuLabel>Reportes</DropdownMenuLabel>
            <DropdownMenuItem
              className="cursor-pointer"
              onClick={() => {
                // Si la ruta no tiene reportes, redirige a la página de reportes sino a la página de creación de reportes
                if (row.original.reports.length > 0) {
                  router.push(
                    `/dashboard/customers/contracts/routes/report/update?reportcode=${row.original.reports[0].code}`
                  );
                } else {
                  router.push(
                    `/dashboard/customers/contracts/routes/report/generate?routecode=${row.original.code}`
                  );
                }
              }}
            >
              {row.original.reports.length > 0 ? (
                <>
                  <UpdateReportIcon />
                  Actualizar reporte
                </>
              ) : (
                <>
                  <PlusSquare />
                  Crear reporte
                </>
              )}
            </DropdownMenuItem>
            {row.original.reports.length > 0 && (
              <DropdownMenuItem>
                <a
                  href={`${process.env.NEXT_PUBLIC_BASE_URL}/reports?reportcode=${row.original.reports[0].code}`}
                  target="_blank"
                  rel="noreferrer"
                  className=" flex items-center justify-start"
                >
                  <ExternalLinkIcon className="w-4 h-4 mr-1" />
                  Ver reporte
                </a>
              </DropdownMenuItem>
            )}

            {/* delete report */}
            {row.original.reports.length > 0 && (
              <DropdownMenuItem
                className="cursor-pointer text-red-500 hover:!text-red-600"
                onClick={() =>
                  router.push(
                    `/dashboard/customers/contracts/routes/report/delete?contractname=${row.original.contractName}&contractcode=${row.original.contractCode}&reportcode=${row.original.reports[0].code}`
                  )
                }
              >
                <Trash2Icon />
                Eliminar reporte
              </DropdownMenuItem>
            )}
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};

export const routesColumnsLength: number = routesColumns.length;
