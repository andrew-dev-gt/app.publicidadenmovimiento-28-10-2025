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

export default function DashboardCustomersContractsRoutesReportDeletePage() {
  const [showDeleteModal, setShowDeleteModal] = useState(true);
  // deleting the report
  const [isDeleting, setIsDeleting] = useState(false);
  const searchParams = useSearchParams();
  const router = useRouter();
  const { toast } = useToast();

  const contractname = searchParams.get("contractname"); // to get back to the routes page
  const contractcode = searchParams.get("contractcode"); // also to get back to the routes page
  const reportcode = searchParams.get("reportcode"); // to delete the report

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const toastId = toast({
        title: "Elimininando reportes e imagenes",
        description: "Por favor espere...",
        duration: Infinity,
        action: (
          <span className=" w-[24px] h-[24px] ">
            <LoaderAnimation />
          </span>
        ),
      });
      // Perform the delete operation
      // /home/kevinguzman/Documentos/GuzmanKevin-Projects/CNP/pem-reports/src/app
      const resp = await axiosInstance.delete(
        `/api/protected/customers/contracts/routes/report?reportcode=${reportcode}`
      );

      if (resp.status === 200) {
        toast({
          title: "Eliminación completa",
          description: "El reporte ha sido eliminado con éxito",
        });
        toastId.dismiss();
      } else {
        toast({
          title: "Error al eliminar el reporte",
          description: "No se pudo eliminar el reporte",
          variant: "destructive",
        });
      }
      setShowDeleteModal(false);
    } catch {
      setShowDeleteModal(false);
      toast({
        title: "Error al eliminar el reporte",
        description: "No se pudo eliminar el reporte",
        variant: "destructive",
      });
    }

    setIsDeleting(false);
    //
    return router.push(
      `/dashboard/customers/contracts/routes?contractname=${contractname}&contractcode=${contractcode}`
    );
  };

  return (
    <AlertDialog open={showDeleteModal}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            ¿Está completamente seguro de eliminar el reporte?
          </AlertDialogTitle>
          <AlertDialogDescription>
            Es posible que este reporte contenga actualizaciones. Una vez
            eliminado, no podrá volver a acceder a esta información.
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
