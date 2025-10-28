"use client";
import { Button, buttonVariants } from "@/components/ui/button";
import { HomeIcon, RefreshCcw } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { WarningIcon } from "./Icons/Icons";

export default function ErrorMessage({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  const router = useRouter();
  return (
    <div className=" flex items-center justify-center w-full h-full">
      {/* card */}
      <div className=" flex flex-col items-center px-10 py-5 w-auto h-auto border border-border_high bg-bg_header text-white p-4 rounded-lg ">
        {/* icon */}
        <div className=" w-[100px] h-[100px] ">
          <div className=" flex items-center justify-center text-xl text-red-400 rounded-full">
            <WarningIcon />
          </div>
        </div>
        <div className=" text-center ">
          <h3 className=" mb-2 text-black font-bold ">{title}</h3>
          <p className=" text-subtitle ">{description}</p>
          {/* buttons */}
          <div className=" flex items-center justify-center mt-4">
            <Link
              href="/dashboard/home"
              className={`${buttonVariants(
                {}
              )} mr-4 !text-black bg-slate-100 hover:bg-slate-200`}
            >
              <HomeIcon />
              Ir al inicio
            </Link>
            <Button onClick={() => router.refresh()}>
              <RefreshCcw /> Intentar de nuevo
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
