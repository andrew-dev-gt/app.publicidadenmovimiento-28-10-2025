"use client";
export const dynamic = 'force-dynamic';
import Link from "next/link";
import { Home } from "lucide-react";
import clsx from "clsx";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { useBreadcrumbStore } from "@/stores/breadcrumbs.store";
import { breadcrumbsPaths } from "@/constants";

type UrlList = {
  path: string;
  text: string;
};


export default function Breadcrumb() {
  const { urlList, addUrl, removeUrl } = useBreadcrumbStore();
  //
  const params = useSearchParams();
  const pathname = usePathname();

  const fullUrl = pathname + "?" + params.toString();

  useEffect(() => {
    let customUrl;
    let customText;
    if (breadcrumbsPaths.reportGenerate.includes(pathname)) {
      customUrl = breadcrumbsPaths.reportGenerate;
      customText = "Generar Reporte";
    } else {
      customUrl = breadcrumbsPaths.reportUpdate;
      customText = "Actualizar Reporte";
    }

    // ? add more urls as needed in breadcrumbsPaths
    const urls = [
      {
        path: breadcrumbsPaths.customers,
        text: "Clientes",
      },
      {
        path: breadcrumbsPaths.contracts,
        text: "Contratos",
      },
      {
        path: breadcrumbsPaths.routes,
        text: "Rutas",
      },
      {
        path: customUrl,
        text: customText,
      },
    ];
    if (breadcrumbsPaths.customers === pathname) {
      // remove
      removeUrl(0);
      // add
      urls[0].path = fullUrl;
      addUrl(urls[0]);
    }
    if (breadcrumbsPaths.contracts === pathname) {
      // remove
      removeUrl(1);
      // add
      urls[1].path = fullUrl;
      addUrl(urls[1]);
    }
    if (breadcrumbsPaths.routes === pathname) {
      // remove
      removeUrl(2);
      // add
      urls[2].path = fullUrl;
      addUrl(urls[2]);
    }
    if (
      breadcrumbsPaths.reportUpdate === pathname ||
      breadcrumbsPaths.reportGenerate === pathname
    ) {
      // add
      urls[3].path = fullUrl;
      addUrl(urls[3]);
    }
  }, [addUrl, fullUrl, pathname, removeUrl]);

  return (
    <nav className="flex items-center w-full h-[50px] space-x-2 text-gray-500 text-sm">
      <Link
        href="/dashboard/home"
        className="hover:text-gray-700 flex items-center"
      >
        <Home size={16} />
      </Link>

      {urlList.map((url: UrlList, index: number) => (
        <div key={index} className="flex items-center">
          <span className=" text-gray-400 ">/</span>
          <Link
            href={url.path}
            className={clsx(
              " flex items-center ml-2 px-2 border hover:text-gray-700 rounded-lg bg-slate-100 "
            )}
          >
            {url.text}
          </Link>
        </div>
      ))}
    </nav>
  );
}
