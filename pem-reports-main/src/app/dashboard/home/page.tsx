"use client";
import { useSessionStore } from "@/stores/session.store";

export default function DashboardHomePage() {
  const { session: user } = useSessionStore();

  return (
    <div className=" dashboard-home flex justify-center items-center w-full h-full ">
      <div className=" text-center">
        <h2 className=" max-sm:text-2xl mb-2 text-4xl font-oswald text-title ">
          <span className=" text-primary_">
            {user?.name} {user?.lastname}
          </span>{" "}
          ¡Bienvenido!
        </h2>
        <p className=" text-subtitle ">Seleccione un opción para iniciar</p>
      </div>
    </div>
  );
}
