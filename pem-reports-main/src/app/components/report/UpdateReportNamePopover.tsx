"use client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent } from "@/components/ui/popover";
import { PopoverTrigger } from "@/components/ui/popover";
import { useToast } from "@/hooks/use-toast";
import axiosInstance from "@/lib/axiosInstance";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { UpdatePen } from "../Icons/Icons";

export default function UpdateReportNamePopover({
  reportId,
  reportName,
}: {
  reportId: number;
  reportName: string;
}) {
  const [open, setOpen] = useState(false); // Estado del popover
  const [newName, setNewName] = useState<string>(reportName);

  const { toast } = useToast();
  const router = useRouter();

  const handleUpdateReportName = async () => {
    try {
      const resp = await axiosInstance.patch(
        "/api/protected/customers/contracts/routes/report/update-name",
        {
          newName: newName,
          reportId: reportId,
        }
      );
      setOpen(false); // Cerrar el popover
      router.refresh();
      if (resp.status === 200) {
        toast({
          title: "Reporte actualizado",
          description: "Nombre de reporte actualizado correctamente",
        });
      } else {
        toast({
          title: "Ha ocurrido un error",
          description: "El nombre de reporte no ha sido actualizado",
          variant: "destructive",
        });
      }
    } catch {
      toast({
        title: "Ha ocurrido un error",
        description: "El nombre de reporte no ha sido actualizado",
        variant: "destructive",
      });
    }
  };
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <div
          onClick={() => setOpen(true)}
          className=" p-[2px] w-6 h-6 bg-primary_ text-white rounded cursor-pointer "
        >
          <UpdatePen />
        </div>
      </PopoverTrigger>
      <PopoverContent className="">
        <div>
          <Label htmlFor="report-name">Nuevo nombre de reporte</Label>
          <div className="relative">
            <Input
              name="report-name"
              className="bg-white pr-10"
              placeholder="Nuevo nombre"
              type="text"
              value={newName}
              onChange={(event) => setNewName(event.target.value)}
            />
          </div>
          <Button onClick={handleUpdateReportName} className=" mt-2 ">
            <UpdatePen />
            Cambiar nombre
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
