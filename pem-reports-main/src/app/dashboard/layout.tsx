import { Toaster } from "@/components/ui/toaster";
import Header from "../components/Header";
import Sidemenu from "../components/Sidemenu";
import { SessionExpiredAlertModal } from "../components/AlertModals";
import "@/lib/axiosInstance"; // Solo para asegurar que se carga
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export default async function DashboardLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // Verificar si el usuario está autenticado y redireccionar si no lo está
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("session_token");

  // Verifica si la cookie existe
  if (!sessionToken) {
    return redirect("/");
  }

  // Verifica la expiración de la cookie
  const cookieValue = sessionToken.value;
  // Si no hay valor de cookie, redirigir
  if (!cookieValue) {
    return redirect("/");
  }

  return (
    <div className=" dashboard-container overflow-y-hidden ">
      <Sidemenu />
      <Header />
      <main className=" _app_content w-full h-full bg-bg_content ">
        {children}
        <SessionExpiredAlertModal />
      </main>
      <Toaster />
    </div>
  );
}
