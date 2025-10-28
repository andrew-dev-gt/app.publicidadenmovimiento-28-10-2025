import PasswordPopover from "@/app/components/account/PasswordPopover";
import { SessionExpiredAlertModal } from "@/app/components/AlertModals";
import ErrorMessage from "@/app/components/ErrorMessage";
import { UserCircleIcon } from "@/app/components/Icons/Icons";
import { buttonVariants } from "@/components/ui/button";
import axiosInstance from "@/lib/axiosInstance";
import { SquarePen } from "lucide-react";
import { cookies } from "next/headers";
import Link from "next/link";

async function getAccount() {
  const cookieStore = await cookies();

  const resp = await axiosInstance.get("/api/protected/users/me", {
    withCredentials: true,
    headers: {
      Cookie: cookieStore.toString(),
    },
  });
  return resp;
}

export default async function DashboardAccountPage() {
  let user = null;
  try {
    const resp = await getAccount();
    user = resp.data;
  } catch (error: unknown) {
    if ((error as { status: number }).status === 401) {
      return <SessionExpiredAlertModal open={true} />;
    } else if ((error as { status: number }).status === 500) {
      return (
        <ErrorMessage
          title="Error en el servidor"
          description="Ha habido un error al cargar los datos"
        />
      );
    }
  }

  return (
    <div className=" sm:px-[20px] py-10 w-full h-full overflow-y-auto ">
      <div className=" max-sm:w-[90%] max-md:w-[500px] md:w-[600px] mx-auto p-[20px] h[900px]  bg-bg_sidemenu rounded-lg border border-border_high/50 ">
        {/* header */}
        <div className=" flex flex-col items-center justify-between mb-5 ">
          <div className=" w-[150px] h-[150px] text-gray-400 ">
            <UserCircleIcon />
          </div>
          <div className=" text-center">
            <p className=" text-title text-3xl font-bold">
              {user?.name} {user?.lastname}
            </p>
            <p className=" my-2 text-subtitle/80 ">{user?.email}</p>
            <p className=" mx-auto max-w-[200px] bg-green-200 text-green-700 rounded ">
              {user?.role}
            </p>
          </div>
        </div>
        <hr />
        {/* content */}
        <div className="py-2">
          <h3 className=" mb-4 text-xl text-title ">Información personal</h3>
          <div className=" max-sm:flex-col max-sm:items-start flex items-center justify-between ">
            <div className="  space-y-4 ">
              <ItemAccount
                title="Nombre"
                text={user?.name + " " + user?.lastname}
              />
              <ItemAccount title="Correo electrónico" text={user?.email} />
              <ItemAccount title="Teléfono" text={user?.phone} />
            </div>
            <div className=" max-sm:mt-2 space-y-4 ">
              <ItemAccount title="Cargo" text={user?.position} />
              <ItemAccount title="LinkedIn" text={user?.linkedin} />
              <ItemAccount title="Rol" text={user?.role} />
            </div>
          </div>
        </div>
        {/* footer */}
        <div className=" max-sm:flex-col max-sm:items-start max-sm:space-x-0 max-sm:space-y-2 flex justify-start items-center space-x-5 pt-4 ">
          <Link
            href={"/dashboard/account/update"}
            className={`${buttonVariants(
              {}
            )} bg-primary_ hover:bg-primaryHover`}
          >
            <SquarePen />
            Editar información
          </Link>
          {/* update password */}
          <PasswordPopover userId={user?.id} />
        </div>
      </div>
    </div>
  );
}

const ItemAccount: React.FC<{ title: string; text: string }> = ({
  title,
  text,
}) => (
  <div>
    <strong>{title}</strong>
    <p className=" max-w-[250px] truncate ">{text}</p>
  </div>
);
