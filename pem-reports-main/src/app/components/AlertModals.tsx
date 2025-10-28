"use client";
import { AlertDialog, AlertDialogContent } from "@/components/ui/alert-dialog";
import {
  AlertDialogTitle,
  AlertDialogFooter,
} from "@/components/ui/alert-dialog";
import {
  AlertDialogDescription,
  AlertDialogHeader,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useExpirationSessionErrorStore } from "@/stores/session.store";
import { LogIn } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

type TypeModal = {
  open?: boolean;
};

export function SessionExpiredAlertModal({ open }: TypeModal) {
  const { isSessionExpired, setSessionExpired } =
    useExpirationSessionErrorStore(); // this status change when axios receives a 401 error

  const router = useRouter();
  const handleClose = () => {
    setSessionExpired(false);
    router.push("/");
  };

  useEffect(() => {
    if (isSessionExpired) {
      console.log("🔒 Mostrando modal de sesión expirada");
    }
  }, [isSessionExpired]);

  return (
    <AlertDialog
      open={open ? open : isSessionExpired}
      onOpenChange={setSessionExpired}
      aria-modal="true"
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Sesión caducada</AlertDialogTitle>
          <AlertDialogDescription>
            Inicie sesión de nuevo para continuar
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <Button
            className=" bg-primary_ hover:bg-primaryHover "
            onClick={handleClose}
          >
            Iniciar sesión
            <LogIn />
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
