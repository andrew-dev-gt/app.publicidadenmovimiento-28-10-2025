"use client";
import { AlertDialog, AlertDialogContent } from "@/components/ui/alert-dialog";
import { AlertDialogTitle } from "@/components/ui/alert-dialog";
import { AlertDialogHeader } from "@/components/ui/alert-dialog";
import { AlertDialogDescription } from "@/components/ui/alert-dialog";
import { useSessionStore } from "@/stores/session.store";
import { useRouter } from "next/navigation";
import { useCallback, useEffect } from "react";
import axiosInstance from "@/lib/axiosInstance";

// ! This page is used to logout the user (it's use when it is necessary to log out the user)
export default function LogoutPage() {
  const { clearSession } = useSessionStore();
  const router = useRouter();

  const getLogout = useCallback(async () => {
    const resp = await axiosInstance.post("/api/protected/logout");
    if (resp.status === 200) {
      clearSession(); // Limpia el estado del usuario
      return router.push("/");
    }
  }, [router, clearSession]); // Sin dependencias si no usa variables externas

  useEffect(() => {
    getLogout();
  }, [getLogout]);

  return (
    <AlertDialog open={true}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>¡Cerrando sesión!</AlertDialogTitle>
          <AlertDialogDescription>
            Cerrando sesión, por favor espere...
          </AlertDialogDescription>
        </AlertDialogHeader>
      </AlertDialogContent>
    </AlertDialog>
  );
}
