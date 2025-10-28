import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import Image from "next/image";
import { HomeIcon } from "./components/Icons/Icons";

export default function NotFound() {
  return (
    <div className=" w-full h-screen flex flex-col items-center justify-center">
      <div className=" text-center ">
        <div className=" mb-12">
          <h2 className=" text-8xl text-primary_ ">404</h2>
          <p className=" text-xl text-subtitle ">Página no encontrada</p>
        </div>
        <Image
          src={"/404.svg"}
          alt="404"
          width={400}
          height={200}
          className=" w-[400px] h-[200px] mx-auto"
        />
        <div className=" mt-12">
          <Link
            className={`${buttonVariants({
              variant: "default",
            })} bg-primary_ hover:bg-primaryHover`}
            href="/"
          >
            <HomeIcon />
            Ir al inicio
          </Link>
        </div>
      </div>
    </div>
  );
}
