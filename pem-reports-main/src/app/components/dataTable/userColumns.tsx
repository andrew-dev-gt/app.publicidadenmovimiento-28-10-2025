"use client";
import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, SquarePen } from "lucide-react";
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
import { roles } from "@/constants";

export type User = {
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
  routes: number; // if the user is a seller, this is the number of routes assigned
  createdAt: Date;
  updatedAt: Date;
};

export const userColumns: ColumnDef<User>[] = [
  {
    header: "Nombre",
    accessorKey: "name",
    cell: ({ row }) => {
      const data = row.original;
      return (
        <div className=" w-[200px] ">
          <span className=" w-[200px] overflow-hidden text-ellipsis whitespace-nowrap text-black ">
            {data.name} {data.lastname}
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
    header: "Fecha de registro",
    accessorKey: "createdAt",
    cell: ({ row }) => {
      const date = row.original;
      return (
        <div className="">
          <span>{dayjs(date.createdAt).format("DD/MM/YYYY")}</span>
        </div>
      );
    },
  },
  {
    header: "Rol",
    accessorKey: "role",
    cell: ({ row }) => {
      const role = row.original;
      return (
        <div
          className={clsx(
            "flex items-center justify-center w-[120px] h-[24px] text-sm px-1 rounded-md",
            role.role === roles[0].label && "bg-[#E1F8D0] text-[#428416]",
            role.role === roles[1].label && "bg-[#F8E1D0] text-[#846516]"
          )}
        >
          <span>{role.role}</span>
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
        <div
          className={clsx(
            "flex items-center justify-center h-[24px] w-[65px] text-sm px-1 rounded-md",
            data.status
              ? "bg-green-300 text-green-700"
              : "bg-red-300 text-red-700"
          )}
        >
          <span>{data.status ? "Activo" : "Inactivo"}</span>
        </div>
      );
    },
  },
  {
    id: "actions",
    header: "Acciones",
    cell: ({ row }) => <UserActions row={row} />,
  },
];

const UserActions = ({ row }: { row: { original: User } }) => {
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
          <DropdownMenuLabel>Acciones Usuarios</DropdownMenuLabel>
          <DropdownMenuItem
            onClick={() => {
              useUserStore.getState().setUser(row.original);
              router.push("/dashboard/users/update");
            }}
          >
            <SquarePen />
            Actualizar usuario
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          {/* <DropdownMenuItem>
                <Route />
                Ver Rutas (PENDIENTE)
              </DropdownMenuItem> */}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};
