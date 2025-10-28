"use client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent } from "@/components/ui/popover";
import { PopoverTrigger } from "@/components/ui/popover";
import { useToast } from "@/hooks/use-toast";
import axiosInstance from "@/lib/axiosInstance";
import { Eye, EyeOff, LockKeyhole } from "lucide-react";
import { useState } from "react";

export default function PasswordPopover({ userId }: { userId: number }) {
  const [open, setOpen] = useState(false); // Estado del popover
  const [password, setPassword] = useState<string>("");
  const [showPassword, setShowPassword] = useState(false);

  const { toast } = useToast();

  const handleUpdatePassword = async () => {
    const resp = await axiosInstance.patch("/api/protected/users/password", {
      password: password,
      userId: userId,
    });
    if (resp.status === 200) {
      setOpen(false); // Cerrar el popover
      toast({
        title: "Contraseña actualizada",
        description: "La contraseña ha sido actualizada correctamente",
      });
    } else {
      toast({
        title: "Ha ocurrido un error",
        description: "La contraseña no ha sido actualizada",
        variant: "destructive",
      });
    }
  };
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="default" onClick={() => setOpen(true)}>
          <LockKeyhole />
          Actualizar contraseña
        </Button>
      </PopoverTrigger>
      <PopoverContent className="">
        <div>
          <Label htmlFor="password">Ingresa nueva contraseña</Label>
          <div className="relative">
            <Input
              className="bg-white pr-10"
              placeholder="Nueva contraseña"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            <button
              type="button"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          <Button
            onClick={handleUpdatePassword}
            className=" mt-2 "
            variant="secondary"
          >
            Actualizar
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
