"use client";
import { useCallback, useEffect, useState } from "react";
import { useDropzone } from "react-dropzone";
import { XIcon } from "lucide-react";
import { CalendarIcon, MapPin } from "lucide-react";
import { CircleAlert } from "lucide-react";
import { CircleCheck, ExternalLinkIcon } from "lucide-react";
import { Upload, UploadIcon, X } from "lucide-react";
import imageCompression from "browser-image-compression";
import axiosInstance from "@/lib/axiosInstance";
import { useDailyreportImagesStore } from "@/stores/dailyreport-images.store";
import { Label } from "@/components/ui/label";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { useToast } from "@/hooks/use-toast";
import { Button, buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import clsx from "clsx";
import { AlertDialog, AlertDialogAction } from "@/components/ui/alert-dialog";
import { AlertDialogCancel } from "@/components/ui/alert-dialog";
import { AlertDialogContent } from "@/components/ui/alert-dialog";
import { AlertDialogDescription } from "@/components/ui/alert-dialog";
import { AlertDialogFooter } from "@/components/ui/alert-dialog";
import { AlertDialogHeader } from "@/components/ui/alert-dialog";
import { AlertDialogTitle } from "@/components/ui/alert-dialog";
import { AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useRouter } from "next/navigation";
import { v4 as uuidv4 } from "uuid";
import { Tooltip, TooltipProvider } from "@/components/ui/tooltip";
import { TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { DailyReport } from "@/types/types";
import { LoaderAnimation, SendEmailIcon, WarningIcon } from "./Icons/Icons";

const MAX_FILES = 45;
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_TOTAL_SIZE = 50 * 1024 * 1024;

interface FileWithPreview extends File {
  preview: string;
  progress: number;
  id: string;
}

export default function DailyreportImageUploader({
  report,
}: {
  report: unknown;
}) {
  const { dailyreport } = useDailyreportImagesStore();

  // valida que no se haya agregado una fecha de actualización y estadísticas
  if (!dailyreport) {
    if (
      typeof report === "object" &&
      report !== null &&
      "dailyreport" in report
    ) {
      return (
        <NotDailyReportAddedMessage
          reportDailyreportUpdates={report.dailyreport}
        />
      );
    }
  } else {
    return <FileUpload report={report as DailyReport} />;
  }
}

function FileUpload({ report }: { report: DailyReport }) {
  const [files, setFiles] = useState<FileWithPreview[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const { dailyreport, clearDailyreport } = useDailyreportImagesStore();

  // estado para en el localstorage para saber si ya se guardaron imagenes
  const [hasUploadedImages, setHasUploadedImages] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      return (
        localStorage.getItem(`uploadedImages_${dailyreport?.code}`) === "true"
      );
    }
    return false;
  });

  const { toast } = useToast();
  const router = useRouter();

  // Función para comprimir imagen
  const compressImage = async (file: File) => {
    const options = {
      maxSizeMB: 1,
      maxWidthOrHeight: 1920,
      useWebWorker: true,
      initialQuality: 0.8,
      fileType: file.type, // Mantener el tipo de archivo original
    };

    try {
      const compressedFile = await imageCompression(file, options);
      // Crear un nuevo archivo con el nombre original para mantener la extensión
      return new File([compressedFile], file.name, {
        type: file.type,
      });
    } catch (error) {
      console.error("Error comprimiendo imagen:", error);
      return file;
    }
  };
  // Función para subir un archivo
  const uploadFile = async (file: FileWithPreview) => {
    const formData = new FormData();

    // Si el archivo es comprimido, asegúrate de mantener la extensión original
    const fileToUpload = new File([file], file.name, {
      type: file.type,
    });

    formData.append("file", fileToUpload);

    try {
      const response = await axiosInstance.post(
        `/api/protected/customers/contracts/routes/report/dailyreport/images?dailyreportcode=${dailyreport?.code}`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
          onUploadProgress: (progressEvent) => {
            const progress = progressEvent.total
              ? Math.round((progressEvent.loaded * 100) / progressEvent.total)
              : 0;
            setFiles((prev) =>
              prev.map((f) => (f.name === file.name ? { ...f, progress } : f))
            );
          },
        }
      );

      if (response.status === 201) {
        removeFile(file);

        return response.data;
      } else {
        throw new Error(response.data?.error || "Error al subir la imagen");
      }
    } catch (error) {
      console.error("Error uploading file:", error);
      throw error;
    }
  };

  // Manejar archivos soltados
  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      // show toast uploading
      const onDropToastId = toast({
        title: "Subiendo archivos",
        description: "Por favor espere...",
        duration: Infinity,
        action: (
          <span className="w-[24px] h-[24px]">
            <LoaderAnimation />
          </span>
        ),
      });
      setError(null);

      if (files.length > MAX_FILES) {
        return toast({
          title: "Límite de carga alcanzado",
          description: `Máximo ${MAX_FILES} archivos permitidos por carga`,
          variant: "destructive",
        });
      }

      // Verificar límites (MAX_FILES * 3)
      if (acceptedFiles.length > MAX_FILES) {
        setError(`Máximo ${MAX_FILES} archivos permitidos`);
        return;
      }

      const totalSize = acceptedFiles.reduce((acc, file) => acc + file.size, 0);
      if (totalSize > MAX_TOTAL_SIZE) {
        setError(
          `Tamaño total máximo permitido: ${MAX_TOTAL_SIZE / 1024 / 1024}MB`
        );
        return;
      }

      // Procesar archivos
      const processedFiles = await Promise.all(
        acceptedFiles.map(async (file) => {
          const compressedFile = await compressImage(file);
          return Object.assign(compressedFile, {
            preview: URL.createObjectURL(compressedFile),
            progress: 0,
            id: uuidv4(), // Generamos un id único
          }) as FileWithPreview;
        })
      );

      setFiles((prev) => [...prev, ...processedFiles]);

      onDropToastId.dismiss();
    },
    [files.length, toast]
  );

  // Subir todos los archivos
  const uploadFiles = async () => {
    setIsUploading(true);
    setError(null);

    // show toast uploading
    const uploadedToastId = toast({
      title: "Subiendo archivos",
      description: "Por favor espere...",
      duration: Infinity,
    });
    try {
      await Promise.all(
        files.map((file) => {
          uploadFile(file);
          // borrar imagen
          removeFile(file);
        })
      );
    } catch {
      setError("Error al subir algunos archivos.");
      toast({
        title: "Error al subir archivos",
        description: "Algunos archivos no pudieron ser subidos",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }

    uploadedToastId.dismiss();

    // acá se guarda en el localstorage que ya se subieron las imagenes
    setHasUploadedImages((prev) => {
      const newState = !prev;
      localStorage.setItem(
        `uploadedImages_${dailyreport?.code}`,
        newState.toString()
      );
      return newState;
    });
  };

  // Eliminar archivo
  const removeFile = (fileToRemove: FileWithPreview) => {
    URL.revokeObjectURL(fileToRemove.preview);
    setFiles((prev) => prev.filter((f) => f?.id !== fileToRemove?.id));
  };

  // valida requisitos para subir archivos (cantidad, tamaño, etc.)
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    noClick: true,
    onDrop,
    onDropRejected: (rejectedFiles) => {
      // Verificar si hay archivos rechazados por cantidad
      if (rejectedFiles.length + files.length > MAX_FILES) {
        setError(
          `Máximo ${MAX_FILES} archivos permitidos. Has intentado subir ${
            rejectedFiles.length + files.length
          } archivos.`
        );
      }
      // Verificar otros tipos de rechazo (tamaño, tipo, etc.)
      else {
        const oversizedFiles = rejectedFiles
          .filter((f) => f.file.size > MAX_FILE_SIZE)
          .map((f) => f.file.name);

        if (oversizedFiles.length > 0) {
          setError(
            `Los siguientes archivos exceden ${
              MAX_FILE_SIZE / 1024 / 1024
            }MB: ${oversizedFiles.join(", - ")}`
          );
        }
      }
    },
    accept: {
      "image/*": [".png", ".jpg", ".jpeg"],
    },
    maxFiles: MAX_FILES,
    maxSize: MAX_FILE_SIZE,
    multiple: true,
    disabled: isUploading,
  });

  // Resetear estados de carga de archivos & enviar correo de actualización al vendedor (finalizar actualización - button)
  const finishDailyreportsUpdates = async () => {
    // Validar que haya archivos para saber que se subieron antes de finalizar
    if (!hasUploadedImages) {
      return toast({
        title: "No hay archivos",
        description: "No se han subido fotos para finalizar la actualización",
        variant: "destructive",
        duration: 3000,
        action: (
          <span className="w-[24px] h-[24px]">
            <WarningIcon />
          </span>
        ),
      });
    }

    // show toast finish uploading
    const finishToastId = toast({
      title: "Finalizando actualización",
      description: "Por favor espere...",
      duration: Infinity,
      action: (
        <span className="w-[24px] h-[24px]">
          <LoaderAnimation />
        </span>
      ),
    });

    // Limpiar URLs de preview
    files.forEach((file) => {
      URL.revokeObjectURL(file.preview);
    });

    // Resetear estados
    setFiles([]);
    setError(null);
    setIsUploading(false);
    // Limpiar el estado del *dailyreport* actual
    clearDailyreport();
    router.refresh(); // refresh the page

    finishToastId.dismiss();
    // show toast finish uploading
    toast({
      title: "Actualización finalizada",
      description: "La actualización ha sido finalizada exito",
      duration: 1500,
    });

    // Limpiar el estado del *dailyreport* actual y el localstorage
    setHasUploadedImages(false);
    localStorage.removeItem(`uploadedImages_${dailyreport?.code}`);
  };

  // send an actualization email to the seller
  const sendEmailToSeller = async () => {
    const toastId = toast({
      title: "Enviando correo",
      description: "Enviando correo de actualización al vendedor...",
      duration: Infinity,
      action: (
        <span className="w-[24px] h-[24px]">
          <LoaderAnimation />
        </span>
      ),
    });
    const mailOptions = {
      to: report?.route.user.email,
      subject: `Actualización en el report ${report.name}`,
      text: `El report ${report.name} ha sido actualizado`,
      html: `
          <div style="background-color: #f6f6f6; padding: 20px;">
            <h2 style="color: #333;">¡Hola ${report?.route.user.name} ${report?.route.user.lastname}!</h2>
            <p style="color: #666;">El reporte <span style="font-weight: bold;">${report.name}</span> ha sido actualizado.</p>
            <p style="color: #666;">Visita el siguiente enlace para ver el reporte:</p>
            <a target="_blank" rel="noreferrer" href="${process.env.NEXT_PUBLIC_BASE_URL}/reports?reportcode=${report.code}" style="background-color: #F16725; color: #fff; padding: 10px; border-radius: 5px; text-decoration: none;">
              Ver reporte
            </a>
            <br />
            <br />
            <br />
            <img src="${process.env.NEXT_PUBLIC_BASE_URL}/logo-pem.png" style="width: 100%; max-width: 600px; border-radius: 5px;" />
          </div>
        `,
    };

    try {
      const resp = await axiosInstance.post(
        "/api/protected/send-email",
        mailOptions
      );
      if (resp.status === 200) {
        toastId.dismiss();
        toast({
          title: "Correo enviado",
          description: "El correo de actualización ha sido enviado al vendedor",
        });
      } else {
        toastId.dismiss();
        toast({
          title: "Error enviando correo",
          description:
            "No se pudo enviar el correo de actualización al vendedor",
          variant: "destructive",
        });
      }
    } catch {
      toastId.dismiss();
      toast({
        title: "Error enviando correo",
        description: "No se pudo enviar el correo de actualización al vendedor",
        variant: "destructive",
      });
    }
  };

  // limpiar cuando el componente se desmonte
  useEffect(() => {
    return () => {
      files.forEach((file) => {
        URL.revokeObjectURL(file.preview);
      });
    };
  }, [files]);

  return (
    <div className=" space-y-4 ">
      <div>
        <Label className="">Acciones</Label>
        <div className=" flex justify-between items-center mt-2 ">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                disabled={!hasUploadedImages}
                className={clsx(
                  " flex flex-col h-auto select-none",
                  hasUploadedImages
                    ? "bg-primary_ hover:bg-primaryHover"
                    : "bg-gray-500 cursor-not-allowed"
                )}
              >
                <p className=" flex items-center space-x-1">
                  <CircleCheck />
                  <span>Finalizar la actualización</span>
                </p>
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>
                  ¿Está seguro que desea finalizar?
                </AlertDialogTitle>
                <AlertDialogDescription>
                  Una vez finalizada, no podrá volver a editar los datos ni las
                  fotografías de la actualización de esta fecha (aún podrá
                  agregar más fotos en nuevas fechas de actualización).
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction onClick={finishDailyreportsUpdates}>
                  Finalizar
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          <Button onClick={sendEmailToSeller} className=" select-none">
            <SendEmailIcon />
            Informar de actualización al vendedor
          </Button>
        </div>
        {/* Daily report status (if images already were uploaded or not) */}
        <Separator className=" mt-2" />
        <div className=" flex justify-between items-center mt-2 ">
          <div>
            <Label className=" text-sm ">Estado de la actualización</Label>
            <p className=" [&_span]:flex [&_span]:justify-start [&_span]:items-center text-sm text-muted-foreground">
              {hasUploadedImages ? (
                <span className=" px-1 py-[2px] max-w-[350px] bg-green-300 text-green-700 rounded ">
                  <CircleCheck className="w-4 h-4 " />
                  <span className="ml-1">
                    Imágenes subidas (Puede finalizar la actualización)
                  </span>
                </span>
              ) : (
                <span className=" px-1 py-[2px] max-w-[240px] bg-red-600 text-red-200 rounded  ">
                  <CircleAlert className="w-4 h-4 " />
                  <span className="ml-1">Aún no se han cargado fotos</span>
                </span>
              )}
            </p>
          </div>
          {/* ir a la página del reporte */}
          <a
            href={`${process.env.NEXT_PUBLIC_BASE_URL}/reports?reportcode=${report?.code}`}
            target="_blank"
            rel="noreferrer"
            className={clsx(
              "flex items-center space-x-1 ml-1 bg-title select-none",
              buttonVariants({})
            )}
          >
            Ver reporte
            <ExternalLinkIcon className="w-4 h-4 " />
          </a>
        </div>
      </div>
      <Separator />
      <div className=" flex justify-between items-center w-full h-[30px] ">
        <div>
          <p className=" ">Tip: comprimir las imagenes antes de subirlas</p>
          <p className=" flex items-center text-sm text-muted-foreground">
            Comprimir aquí:{" "}
            <a
              href="https://tinypng.com"
              className="flex items-center space-x-1 ml-1 underline"
              target="_blank"
              rel="noreferrer"
            >
              <span>tinypng.com</span> <ExternalLinkIcon size={14} />
            </a>
          </p>
        </div>
        <div className=" flex flex-col items-end ">
          <Label>
            Actualización del reporte{" "}
            {/* <span className=" text-primary_">{report?.name} </span> */}
          </Label>
          <small className=" flex items-center justify-start  mt-1 text-subtitle">
            <CalendarIcon className="w-4 h-4 mr-1" />
            {dailyreport?.date
              ? format(dailyreport.date, "PPP", { locale: es })
              : "Fecha no disponible"}
          </small>
        </div>
      </div>
      <Separator />
      {/* Drag and Drop field to upload images*/}
      <div
        {...getRootProps()}
        className={`
          p-8 border-2 border-dashed rounded-lg
          ${
            isDragActive
              ? "border-blue-500 bg-blue-50"
              : "border-gray-300 bg-transparent"
          }
          ${
            isUploading
              ? "opacity-50 cursor-not-allowed"
              : "cursor-pointer hover:border-blue-500"
          }
          transition-colors
        `}
      >
        <input {...getInputProps()} />
        <div className="flex flex-col items-center space-y-2">
          <Upload className="w-8 h-8 text-gray-400" />
          <p className="text-sm text-gray-600 text-center">
            Arrastre 27 o 45 (máx. {MAX_FILES}) imágenes (recuerde comprimir las
            imágenes antes de cargarlas)
            <br />
            <span className="text-xs text-gray-500">
              Máximo {MAX_FILE_SIZE / 1024 / 1024}MB por archivo
            </span>
          </p>
        </div>
      </div>

      {error && (
        <div className=" relative flex items-center space-x-2 text-red-500 text-sm p-2 bg-red-50 rounded">
          <span>{error}</span>
          <XIcon
            className=" absolute top-2 right-2 cursor-pointer "
            onClick={() => setError(null)}
          />
        </div>
      )}
      <div className="flex items-center space-x-2 text-gray-500 text-sm rounded ">
        <span className={files.length > MAX_FILES ? "text-red-500" : ""}>
          Imagenes: {files.length}/{MAX_FILES}
        </span>
      </div>

      {files.length > 0 && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {files.map((file, index) => (
              <div key={file.id} className="relative">
                <div className="aspect-square relative rounded overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={file.preview}
                    alt={`Preview ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                  {/* Barra de progreso */}
                  {isUploading && (
                    <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-200">
                      <div
                        className="h-full bg-primary_ transition-all duration-300"
                        style={{ width: `${file.progress}%` }}
                      />
                    </div>
                  )}
                </div>

                {/* Botón de eliminar */}
                {!isUploading && (
                  <button
                    onClick={() => removeFile(file)}
                    className="absolute top-2 right-2 p-1 bg-white rounded-full shadow hover:bg-gray-100"
                  >
                    <X className="w-4 h-4 text-gray-500" />
                  </button>
                )}
              </div>
            ))}
          </div>

          <Button
            onClick={uploadFiles}
            disabled={isUploading || files.length === 0}
            className={`
              w-full py-2 px-4 rounded
              ${
                isUploading
                  ? "bg-primary_/70 cursor-not-allowed"
                  : "bg-primary_ hover:bg-primaryHover"
              }
              text-white font-medium transition-colors
            `}
          >
            {isUploading ? (
              <div className="flex items-center justify-center space-x-2">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Subiendo...</span>
              </div>
            ) : (
              <>
                <UploadIcon />
                Subir imágenes
              </>
            )}
          </Button>
        </div>
      )}
    </div>
  );
}

function NotDailyReportAddedMessage({
  reportDailyreportUpdates,
}: {
  reportDailyreportUpdates: unknown;
}) {
  // order the dailyreport updates descending
  const dailyreportsupdates = Array.isArray(reportDailyreportUpdates)
    ? [...reportDailyreportUpdates].reverse()
    : [];

  return (
    <div className=" flex items-start justify-start w-full h-auto space-x-2 p-2 rounded  ">
      {/* Dates of the dailyreport updates */}
      <ScrollArea className=" p-2 min-w-[150px] max-w-[150px] h-[500px] rounded-md border">
        <div className="">
          <h4 className="mb-4 text-sm font-medium leading-none">
            Actualizaciones ({(reportDailyreportUpdates as unknown[]).length})
          </h4>
          {dailyreportsupdates.map(
            (dailyreportupdate: unknown, index: number) => (
              <div
                className=" flex items-center justify-start py-[2px] bg-slate-100 rounded-md mb-2"
                key={index}
              >
                <span>
                  <MapPin className=" mr-1 text-xs w-4 " size={16} />
                </span>
                <div className=" flex flex-col justify-start items-start px-1 text-sm text-subtitle">
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <p className=" max-w-[95px] truncate ">
                          {(dailyreportupdate as { location: string }).location}
                        </p>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>
                          {(dailyreportupdate as { location: string }).location}
                        </p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>

                  <small className=" text-xs text-subtitle ">
                    {format(
                      new Date((dailyreportupdate as { date: Date }).date),
                      "dd/MM/yyyy"
                    )}
                  </small>
                </div>
                <Separator className="my-2" />
              </div>
            )
          )}
        </div>
      </ScrollArea>

      <div>
        <div className=" flex justify-start items-start px-4 py-3 bg-red-100 rounded border ">
          <CircleAlert className=" mr-3 h-8 w-8 text-red-500 " />
          <div>
            <Label className=" text-red-500 ">
              ¡No se ha agregado ninguna fecha de actualización!
            </Label>
            <p className=" text-red-400 ">
              Para poder actualizar (agregar fotos) a este reporte, debe agregar
              una fecha de actualización e incluir las estadísticas de personas,
              motos, vehículos y lugar.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
