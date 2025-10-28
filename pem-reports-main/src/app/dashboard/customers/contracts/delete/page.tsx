"use client";
export const dynamic = "force-dynamic";

import { useState } from "react";
import { AlertDialog, AlertDialogAction } from "@/components/ui/alert-dialog";
import { AlertDialogCancel } from "@/components/ui/alert-dialog";
import { AlertDialogContent } from "@/components/ui/alert-dialog";
import { AlertDialogDescription } from "@/components/ui/alert-dialog";
import { AlertDialogFooter } from "@/components/ui/alert-dialog";
import { AlertDialogHeader } from "@/components/ui/alert-dialog";
import { AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useRouter, useSearchParams } from "next/navigation";
import axiosInstance from "@/lib/axiosInstance";
import { useToast } from "@/hooks/use-toast";
import { LoaderAnimation } from "@/app/components/Icons/Icons";

export default function DashboardCustomersContractsDeletePage() {
  const [showDeleteModal, setShowDeleteModal] = useState(true);
  const searchParams = useSearchParams();
  // deleting the contract
  const [isDeleting, setIsDeleting] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const customerCode = searchParams.get("customerCode");
  const contractCode = searchParams.get("contractCode");

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const toastId = toast({
        title: "Elimininando contrato, rutas, reportes e imagenes",
        description: "Por favor espere...",
        duration: Infinity,
        action: (
          <span className=" w-[24px] h-[24px] ">
            <LoaderAnimation />
          </span>
        ),
      });
      // Perform the delete operation
      const resp = await axiosInstance.delete(
        "/api/protected/customers/contracts?contractCode=" + contractCode
      );

      if (resp.status === 200) {
        toast({
          title: "Eliminación completa",
          description: "El contrato ha sido eliminado con éxito",
        });
        toastId.dismiss();
      } else {
        toast({
          title: "Error al eliminar el contrato",
          description: "No se pudo eliminar el contrato",
          variant: "destructive",
        });
      }
      setShowDeleteModal(false);
    } catch {
      setShowDeleteModal(false);
      toast({
        title: "Error al eliminar el contrato",
        description: "No se pudo eliminar el contrato",
        variant: "destructive",
      });
    }
    setIsDeleting(false);
    router.push(`/dashboard/customers/contracts?customerCode=${customerCode}`);
  };

  return (
    <AlertDialog open={showDeleteModal}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            ¿Está completamente seguro de eliminar el contrato?
          </AlertDialogTitle>
          <AlertDialogDescription>
            Es posible que este contrato tenga asignadas rutas y reportes e
            imagenes. Una vez eliminado, no podrá volver a acceder a esta
            información.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel
            disabled={isDeleting}
            onClick={() => {
              setShowDeleteModal(false);
              router.back();
            }}
          >
            Cancelar
          </AlertDialogCancel>
          <AlertDialogAction
            disabled={isDeleting}
            className="bg-red-500 hover:bg-red-600"
            onClick={handleDelete}
          >
            Eliminar de forma permanente
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
