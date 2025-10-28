"use client";
import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, SquareArrowOutUpRight, SquarePen } from "lucide-react";
import dayjs from "dayjs";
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
import { useUserStore } from "@/stores/users.store";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Paths2Icon } from "../Icons/Icons";
import { useToast } from "@/hooks/use-toast";

export type Seller = {
  id: number;
  code: string;
  name: string;
  lastname: string;
  email: string;
  phone?: string;
  address?: string;
  position?: string;
  linkedin?: string;
  password: string;
  status: boolean;
  role: string;
  routes: []; // if the user is a seller, this is the number of routes assigned
  createdAt: Date;
  updatedAt: Date;
};

export const sellerColumns: ColumnDef<Seller>[] = [
  {
    header: "Nombre",
    accessorKey: "name",
    cell: ({ row }) => {
      const data = row.original;
      return (
        <div className=" max-w-[200px] truncate ">
          <span className="text-black">
            {data.name} {data.lastname}
          </span>
        </div>
      );
    },
  },
  {
    header: "Email",
    accessorKey: "email",
    cell: ({ row }) => {
      const data = row.original;
      return (
        <div>
          <span
            className={clsx(
              "text-sm w-[150px] overflow-hidden text-ellipsis whitespace-nowrap",
              data.email ? "text-black" : "text-gray-500"
            )}
          >
            {data.email ? data.email : "Sin correo"}
          </span>
        </div>
      );
    },
  },
  {
    header: "Teléfono",
    accessorKey: "phone",
    cell: ({ row }) => {
      const data = row.original;
      return (
        <div className=" max-w-[200px] truncate">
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
    header: "LinkedIn",
    accessorKey: "linkedin",
    cell: ({ row }) => {
      const data = row.original;
      return (
        <div>
          {data.linkedin ? (
            <a
              href={data.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className={clsx(
                "text-sm",
                data.linkedin ? "text-black" : "text-gray-500"
              )}
            >
              <div className="flex items-center gap-1">
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span className="w-[150px] overflow-hidden text-ellipsis whitespace-nowrap ">
                        {data.linkedin}
                      </span>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>{data.linkedin}</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
                <SquareArrowOutUpRight size={16} />{" "}
              </div>
            </a>
          ) : (
            <span className="text-sm text-gray-500">Sin LinkedIn</span>
          )}{" "}
        </div>
      );
    },
  },
  {
    header: "Fecha de registro",
    accessorKey: "createdAt",
    cell: ({ row }) => {
      const date = row.original;
      return (
        <div className=" max-w-[200px] truncate ">
          <span>{dayjs(date.createdAt).format("DD/MM/YYYY")}</span>
        </div>
      );
    },
  },
  {
    header: "Estado",
    accessorKey: "status",
    cell: ({ row }) => {
      const data = row.original;
      return (
        <div className="">
          <span
            className={clsx(
              "px-2 py-[2px] rounded",
              !data.status && "bg-red-300 text-red-700",
              data.status && "bg-green-300 text-green-700"
            )}
          >
            {data.status ? "Activo" : "Inactivo"}
          </span>
        </div>
      );
    },
  },
  {
    header: "Cargo",
    accessorKey: "position",
    cell: ({ row }) => {
      const role = row.original;
      return (
        <div className="flex items-center justify-start h-[24px] text-sm ">
          {role.position ? (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <span className=" w-[150px] overflow-hidden text-ellipsis whitespace-nowrap">
                    {role.position}
                  </span>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{role.position}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          ) : (
            <span className=" text-subtitle/80">Sin cargo</span>
          )}
        </div>
      );
    },
  },
  {
    id: "actions",
    header: "Acciones",
    cell: ({ row }) => <SellerActions row={row} />,
  },
];

const SellerActions = ({ row }: { row: { original: Seller } }) => {
  const router = useRouter();
  const { toast } = useToast();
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
          <DropdownMenuLabel>Acciones Usuarios</DropdownMenuLabel>
          <DropdownMenuItem
            onClick={() => {
              useUserStore.getState().setUser(row.original); // TODO: Here update the selected seller (user)
              router.push("/dashboard/sellers/update");
            }}
            // onClick={() => alert(row.original.status)}
            className=" cursor-pointer "
          >
            <SquarePen />
            Actualizar vendedor
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={() => {
              if (row.original.routes?.length > 0) {
                router.push(
                  `/dashboard/sellers/routes?sellerId=${row.original.id}`
                );
              } else {
                toast({
                  title: "Sin rutas asignadas",
                  description: "No tienes rutas asignadas para este vendedor",
                  variant: "destructive",
                });
              }
            }}
            className=" cursor-pointer "
          >
            <Paths2Icon />
            Ver Rutas
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};

export const sellerColumnsLengthAdmin: number = sellerColumns.length + 1;