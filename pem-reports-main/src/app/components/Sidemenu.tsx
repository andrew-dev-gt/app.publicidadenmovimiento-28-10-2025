"use client";
import { useRouter } from "next/navigation";
import axiosInstance from "@/lib/axiosInstance";
import { AccountIcon, CustomersIcon, Paths2Icon } from "./Icons/Icons";
import { HomeIcon, SellerIcon } from "./Icons/Icons";
import { SignOutIcon, UsersIcon } from "./Icons/Icons";
import ErrorMessage from "./ErrorMessage";
import { useSessionStore } from "@/stores/session.store";
import { roles } from "@/constants";
import { useSidemenuStore } from "@/stores/sidemenu.store";
import { PanelLeftClose } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import TemplateSideMenuContainer from "./sidemenu/TemplateSideMenuContainer";
import SidemenuItem from "./sidemenu/SidemenuItem";
import SkeletonSidemenu from "./sidemenu/SkeletonSidemenu";

export default function Sidemenu() {
  const router = useRouter();
  const { session: user, clearSession } = useSessionStore();

  const { isShowMenu, setIsShowMenu } = useSidemenuStore();

  const handleLogout = async () => {
    try {
      const resp = await axiosInstance.post("/api/protected/logout");
      if (resp.status === 200) {
        clearSession(); // Limpia el estado del usuario
        return router.push("/");
      }
    } catch (error: unknown) {
      // if (error.status === 500) {
      //   return (
      //     <ErrorMessage
      //       title="Error en el servidor"
      //       description="Ha habido un error al eliminar la sesión"
      //     />
      //   );
      // }
      if ((error as { status: number }).status === 500) {
        return (
          <ErrorMessage
            title="Error en el servidor"
            description="Ha habido un error al eliminar la sesión"
          />
        );
      }
    }
  };

  if (!user) {
    return <SkeletonSidemenu />;
  }
  // roles[0] = admin
  else if (user?.role === roles[0].value) {
    return (
      <TemplateSideMenuContainer
        isShowMenu={isShowMenu}
        setIsShowMenu={setIsShowMenu}
      >
        <AdminMenuItems handleLogout={handleLogout} />
      </TemplateSideMenuContainer>
    );
  } else if (user?.role === roles[1].value) {
    // roles[1] = seller
    return (
      <TemplateSideMenuContainer
        isShowMenu={isShowMenu}
        setIsShowMenu={setIsShowMenu}
      >
        <SellerMenuItems handleLogout={handleLogout} userId={user?.id} />
      </TemplateSideMenuContainer>
    );
  }
}

// Menu Items for a Seller
function SellerMenuItems({
  handleLogout,
  userId,
}: {
  handleLogout: () => void;
  userId: number;
}) {
  const { isShowMenu, setIsShowMenu } = useSidemenuStore();

  return (
    <>
      <div className=" flex flex-col h-full ">
        <SidemenuItem
          icon={<HomeIcon />}
          title="Inicio"
          href="/dashboard/home"
        />
        <SidemenuItem
          icon={<Paths2Icon />}
          title="Mis Rutas"
          href={`/dashboard/seller-routes?sellerId=${userId}`}
        />
        <SidemenuItem
          icon={<AccountIcon />}
          title="Cuenta"
          href="/dashboard/account"
        />

        <div className=" h-auto grow " />
        <button
          className="flex items-center justify-start my-2 w-full h-[44px] px-[20px] text-menu_item hover:text-red-400 "
          onClick={handleLogout}
        >
          <span className="w-[28px] h-[28px] mr-4">
            <SignOutIcon />
          </span>
          Salir
        </button>

        <div className=" lg:hidden ">
          <Separator />
          {/* hidde menu */}
          <button
            onClick={() => setIsShowMenu(!isShowMenu)}
            className=" flex items-center justify-start my-2 w-full h-[44px] px-[20px] bg-slate-100 rounded "
          >
            <span className=" flex justify-center items-center w-[20px] h-[20px] mr-4 rounded text-subtitle ">
              <PanelLeftClose size={24} />
            </span>
            Cerrar menu
          </button>
        </div>
      </div>
      <div className=" h-[10px]" />
    </>
  );
}

// Menu Items for an Admin
function AdminMenuItems({ handleLogout }: { handleLogout: () => void }) {
  const { isShowMenu, setIsShowMenu } = useSidemenuStore();

  return (
    <>
      <div className=" flex flex-col h-full ">
        <SidemenuItem
          icon={<HomeIcon />}
          title="Inicio"
          href="/dashboard/home"
        />
        <SidemenuItem
          icon={<CustomersIcon />}
          title="Clientes"
          href="/dashboard/customers"
        />
        <SidemenuItem
          icon={<SellerIcon />}
          title="Vendedores"
          href="/dashboard/sellers"
        />
        {/* <SidemenuItem
          icon={<TruckIcon />}
          title="Vehiculos"
          href="/dashboard/trucks"
        /> */}
        <SidemenuItem
          icon={<UsersIcon />}
          title="Usuarios"
          href="/dashboard/users"
        />
        <SidemenuItem
          icon={<AccountIcon />}
          title="Cuenta"
          href="/dashboard/account"
        />
        <div className=" h-auto grow " />
        <button
          className="flex items-center justify-start my-2 w-full h-[44px] px-[20px] text-menu_item hover:text-red-400 "
          onClick={handleLogout}
        >
          <span className="w-[28px] h-[28px] mr-4">
            <SignOutIcon />
          </span>
          Salir
        </button>

        <div className=" lg:hidden ">
          <Separator />
          {/* hidde menu */}
          <button
            onClick={() => setIsShowMenu(!isShowMenu)}
            className=" flex items-center justify-start my-2 w-full h-[44px] px-[20px] bg-slate-100 rounded "
          >
            <span className=" flex justify-center items-center w-[20px] h-[20px] mr-4 rounded text-subtitle ">
              <PanelLeftClose size={24} />
            </span>
            Cerrar menu
          </button>
        </div>
      </div>
      <div className=" h-[50px]" />
    </>
  );
}
