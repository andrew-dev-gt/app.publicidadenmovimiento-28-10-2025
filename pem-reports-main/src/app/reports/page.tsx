"use client";
export const dynamic = "force-dynamic";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import axiosInstance from "@/lib/axiosInstance";
import { companies } from "@/constants";
import { LinkedInIcon, PdfIcon, PdfXIcon } from "../components/Icons/Icons";
import { LoaderAnimation } from "../components/Icons/Icons";
import { useToast } from "@/hooks/use-toast";
import { Toaster } from "@/components/ui/toaster";
import Page1_ManagerLogo from "../components/public-report/Page1_ManagerLogo";
import Page2_CustomerLogo from "../components/public-report/Page2_CustomerLogo";
import Page4_TotalImpactDataPromotionPerDay from "../components/public-report/Page4_TotalImpactDataPromotionPerDay";
import Page3_DailyImpactVallaTruck from "../components/public-report/Page3_DailyImpactVallaTruck";
import Page5_TotalImpactPromotion from "../components/public-report/Page5_TotalImpactPromotion";
import { LoaderCircleIcon, MailIcon, SmartphoneIcon } from "lucide-react";
import PageImagesTemplate from "../components/public-report/PageImagesTemplate";
import { DailyReportWithImages, ReportType } from "@/types/types";

// Probando nuevas librerias para generar el PDF
import { PDFDocument } from "pdf-lib";
import { toPng } from "html-to-image";

const PEM_LOGO_PATH = "/logo-pem.png";
const PUBLIEST_LOGO_PATH = "/logo-publiest.png";

interface ReporteState {
  data: ReportType | null;
  status: "loading" | "success" | "not-found" | "error";
}

function PublicReportsContent() {
  const searchParams = useSearchParams();
  const reportCode = searchParams.get("reportcode"); // code del reporte (query)
  const [report, setReport] = useState<ReporteState>({
    data: null,
    status: "loading",
  }); // reporte en cuestión

  const getReport = useCallback(async () => {
    try {
      const { data } = await axiosInstance.get(
        `/api/public/report?reportcode=${reportCode}`
      );
      console.log(data);
      setReport({
        data: data,
        status: "success",
      });
    } catch {
      setReport({
        data: null,
        status: "not-found",
      });
    }
  }, [reportCode]); // Agrega las dependencias necesarias

  useEffect(() => {
    getReport();
  }, [getReport]);

  if (report.status === "loading") {
    return (
      <div className=" flex items-center justify-center w-screen h-screen ">
        <div className=" flex items-center justify-center ">
          <LoaderCircleIcon className=" mr-1 w-6 h-6 animate-spin" />
          <p>Cargando reporte...</p>
        </div>
      </div>
    );
  }
  if (report.status === "not-found") {
    return (
      <div className=" flex items-center justify-center w-screen h-screen text-subtitle ">
        <span className=" w-[32px] h-[32px] mr-2 ">
          <PdfXIcon />
        </span>
        <div>
          <p className=" text-title text-lg ">No hay reportes para mostrar.</p>
          <p className=" text-sm ">
            Verique el link del reporte o solicitelo nuevamente por favor.
          </p>
        </div>
      </div>
    );
  } else {
    return report.data ? <Report report={report.data} /> : null;
  }
}
function Report({ report }: { report: ReportType }) {
  const [reportLogo, setReportLogo] = useState<string | null>(PEM_LOGO_PATH); // logo del reporte
  // const [html2PDFFunc, setHtml2PDFFunc] = useState<typeof html2PDF | null>(
  //   null
  // );

  const contentRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  // set the logo of the report
  useEffect(() => {
    setReportLogo(
      report?.route.company === companies[0].value
        ? PEM_LOGO_PATH
        : PUBLIEST_LOGO_PATH
    );
  }, [report]);

  // // load the html2PDF library dynamically
  // useEffect(() => {
  //   const loadLibrary = async () => {
  //     const html2PDF = (await import("jspdf-html2canvas")).default;
  //     setHtml2PDFFunc(() => html2PDF);
  //   };
  //   loadLibrary();
  // }, []);

  const exportPDF = async (): Promise<void> => {
    toast({
      title: "Generando PDF",
      description: "0% completado",
      duration: Infinity,
      action: (
        <span className="w-[24px] h-[24px]">
          <LoaderAnimation />
        </span>
      ),
    });

    if (!contentRef.current) {
      const toastId = toast({
        title: "Error",
        description: "No se pudo generar el PDF. Intente de nuevo.",
        variant: "destructive",
      });
      toastId.dismiss();
      return;
    }

    try {
      const pdfDoc = await PDFDocument.create();
      const pages = Array.from(
        contentRef.current.querySelectorAll(".page_")
      ) as HTMLElement[];

      if (pages.length === 0) {
        throw new Error("No se encontraron páginas para exportar");
      }

      const pngPages = await Promise.all(
        pages.map((page) =>
          toPng(page, {
            quality: 0.8,
            pixelRatio: 1,
            cacheBust: true,
            style: {
              objectFit: "contain",
            },
          })
        )
      );

      for (let i = 0; i < pngPages.length; i++) {
        await new Promise((r) => requestAnimationFrame(r));

        const pngData = pngPages[i];
        const pngImage = await pdfDoc.embedPng(pngData);
        const page = pdfDoc.addPage([842, 595]);

        const { width, height } = pngImage.scale(1);
        const pageWidth = page.getWidth();
        const pageHeight = page.getHeight();

        const scaleFactor = Math.min(pageWidth / width, pageHeight / height);
        const scaledWidth = width * scaleFactor;
        const scaledHeight = height * scaleFactor;
        const x = (pageWidth - scaledWidth) / 2;
        const y = (pageHeight - scaledHeight) / 2;

        page.drawImage(pngImage, {
          x,
          y,
          width: scaledWidth,
          height: scaledHeight,
        });

        // 👇 Actualizar el contenido del toast con porcentaje
        const percent = Math.round(((i + 1) / pngPages.length) * 100);
        toast({
          // id: toastId, // ← clave
          title: "Generando PDF",
          description: `${percent}% completado`,
          duration: Infinity,
          action: (
            <span className="w-[24px] h-[24px]">
              <LoaderAnimation />
            </span>
          ),
        });
      }

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: "application/pdf" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = "reporte-completo.pdf";
      link.click();

      toast({
        title: "PDF generado con éxito!",
        description: "El archivo PDF se ha descargado.",
      });
    } catch (error) {
      console.error("Error al generar el PDF:", error);
      toast({
        title: "Error al generar el PDF",
        description:
          error instanceof Error ? error.message : "Error desconocido",
        variant: "destructive",
      });
    }
  };

  // ? this is the way to divide the array into 3 parts
  // ejemplo: arr = [1, 2, 3, 4, 5, 6, 7, 8, 9]
  // arr.slice(0, arr.length / 3)
  // arr.slice(arr.length / 3, arr.length / 3 * 2)
  // arr.slice(arr.length / 3 * 2)

  return (
    <Suspense fallback={<LoaderAnimation />}>
      <div className=" relative w-full h-auto bg-bg_header ">
        {/* Button to generate the report PDF */}
        <div
          onClick={exportPDF}
          className={` fixed bottom-10 left-5 flex items-center justify-center bg-gray-800 text-white p-2
          h-auto w-auto rounded cursor-pointer hover:bg-black duration-300 shadow-2xl shadow-black `}
        >
          <span className=" uppercase text-xs ">Generar</span>
          <span className="w-[24px] h-[24px] ml-2 ">
            <PdfIcon />
          </span>
        </div>

        {/* PDF Container */}
        <div ref={contentRef} className=" h-auto ">
          {/* 1st PAGE: logo PEM or PUBLIEST */}
          {reportLogo && (
            <Page1_ManagerLogo
              imagePath={`${process.env.NEXT_PUBLIC_BASE_URL}${reportLogo}`}
              imageAlt={`Logo ${report.route.company}`}
            />
          )}
          {/* 2nd PAGE: Customer logo*/}
          <Page2_CustomerLogo
            reportName={report?.name}
            customerLogoPath={report.route.contract.customer.logo_url || ""} // TODO: Change this for the customer logo
            customerLogoAlt={`Logo ${report.route.contract.customer.name}`} // TODO: Change this for the customer name
            managerLogoPath={`${process.env.NEXT_PUBLIC_BASE_URL}${reportLogo}`}
            managerLogoAlt={`Logo ${report?.route.company}`}
          />

          {report ? (
            <>
              {/* Images report */}
              {report.dailyreport
                ?.slice() // Crea una copia para no modificar el original
                .sort(
                  (a, b) =>
                    new Date(a.date).getTime() - new Date(b.date).getTime()
                )
                .map((dailyReport: DailyReportWithImages, index: number) => (
                  <div key={index} className=" h-auto ">
                    {/* first page of images (1 - images.length / 3) */}
                    <PageImagesTemplate
                      managerLogoPath={`${process.env.NEXT_PUBLIC_BASE_URL}${reportLogo}`}
                      managerLogoAlt={`Logo ${report?.route.company}`}
                      dailyReportLocation={dailyReport?.location}
                      dailyReportDate={dailyReport?.date}
                      showDate={true}
                      images={dailyReport?.images.slice(
                        0,
                        dailyReport?.images.length / 3
                      )}
                      gridColumns={dailyReport?.images.length > 27 ? 5 : 3}
                    />
                    {/* second page of images (images.length / 3 - images.length / 3 * 2) */}
                    <PageImagesTemplate
                      managerLogoPath={`${process.env.NEXT_PUBLIC_BASE_URL}${reportLogo}`}
                      managerLogoAlt={`Logo ${report?.route.company}`}
                      dailyReportLocation={dailyReport?.location}
                      dailyReportDate={dailyReport?.date}
                      showDate={false}
                      images={dailyReport?.images.slice(
                        dailyReport?.images.length / 3,
                        (dailyReport?.images.length / 3) * 2
                      )}
                      gridColumns={dailyReport?.images.length > 27 ? 5 : 3}
                    />
                    {/* third page of images (images.length / 3 * 2 - end) */}
                    <PageImagesTemplate
                      managerLogoPath={`${process.env.NEXT_PUBLIC_BASE_URL}${reportLogo}`}
                      managerLogoAlt={`Logo ${report?.route.company}`}
                      dailyReportLocation={dailyReport?.location}
                      dailyReportDate={dailyReport?.date}
                      showDate={false}
                      images={dailyReport?.images.slice(
                        (dailyReport?.images.length / 3) * 2
                      )}
                      gridColumns={dailyReport?.images.length > 27 ? 5 : 3}
                    />
                  </div>
                ))}
              {/* 3rd PAGE (Gráfica): Impacto Diario Camión Valla */}
              <Page3_DailyImpactVallaTruck dailyreports={report.dailyreport} />
              {/* 4th PAGE (Table): Stats report */}
              <Page4_TotalImpactDataPromotionPerDay
                dailyreport={report.dailyreport}
              />
              <div className=" my-[40px] "></div> {/* Spacing */}
              {/* 5th PAGE (Gráfica): Images report */}
              <Page5_TotalImpactPromotion dailyreports={report.dailyreport} />
              {/* Seller signature */}
              <div
                className=" flex !pt-[100px] !pb-[50px] bg-slate-100 page_ "
                style={{ padding: "0 40px" }}
              >
                <figure className=" w-[300px]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`${process.env.NEXT_PUBLIC_BASE_URL}${reportLogo}`}
                    alt="Logo - PEM"
                  />
                </figure>
                <div className=" pl-20 w-[calc(100%-300px)] ">
                  <p className=" text-subtitle ">Vendedor</p>
                  <div className="">
                    <strong className=" text-title text-2xl uppercase">
                      {report?.route.user.name} {report?.route.user.lastname}
                    </strong>
                    <p className=" italic text-subtitle ">
                      {"Cargo del vendedor"}
                    </p>
                  </div>
                  <div className=" mt-5 text-subtitle ">
                    <div className=" flex space-x-2 ">
                      <MailIcon size={20} />
                      <p>{report?.route.user.email}</p>
                    </div>
                    {report?.route.user.phone && (
                      <div className=" flex my-4 space-x-2 ">
                        <SmartphoneIcon size={20} />
                        <p>{report?.route.user.phone}</p>
                      </div>
                    )}
                    {report?.route.user.linkedin && (
                      <div className=" flex ">
                        <span className=" w-[24px] h-[24px] mr-2 ">
                          <LinkedInIcon />
                        </span>
                        <p>{report?.route.user.linkedin}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div>No hay images para mostrar</div>
          )}
        </div>
        <Toaster />
      </div>
    </Suspense>
  );
}

// Este es el componente verdadero que es exportado
export default function PublicReportsPage() {
  return (
    <Suspense fallback={<div>Cargando...</div>}>
      <PublicReportsContent />
    </Suspense>
  );
}
