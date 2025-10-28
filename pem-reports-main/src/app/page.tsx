import Image from "next/image";
import vehicleImg from "../assets/images/vehicle.gif";
import LoginForm from "./components/formsUI/LoginForm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const TITLE = "Publicidad En Movimiento - CNP Network";
const DESCRIPTION = "Publicidad en movimiento para tu empresa";
const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;
const LOGO_URL = "/logo-pem.png";

export const metadata = {
  title: TITLE,
  description: "Publicidad en movimiento para tu empresa",
  metadataBase: new URL(`${BASE_URL}`), // Configura tu dominio aquí

  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: BASE_URL,
    siteName: TITLE,
    images: [
      {
        url: LOGO_URL, // o URL absoluta
        width: 1200,
        height: 630,
      },
    ],
    locale: "es_ES",
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: [`${BASE_URL}${LOGO_URL}`], // URL absoluta
  },

  alternates: {
    canonical: BASE_URL,
  },

  // Opcional: para iOS/Android
  appleWebApp: {
    capable: true,
    title: TITLE,
    statusBarStyle: "black-translucent",
  },

  formatDetection: {
    telephone: false,
  },
};

export default async function LoginPage() {
  const sessionCookie = await cookies();

  // if user is logged in, redirect to dashboard
  if (sessionCookie.has("session_token")) {
    return redirect("/dashboard/home");
  }

  return (
    <div className=" homepage-container flex flex-col items-center justify-center h-screen">
      <header className=" max-sm:px-0 flex items-center justify-between px-[40px] w-full h-[100px] ">
        <figure className="text-4xl font-bold">
          <Image
            src={"/logo-pem.png"}
            alt="logo PEM"
            width={150}
            height={100}
            className=" max-h-[90px] w-auto "
          />
        </figure>
      </header>

      {/* content */}
      <main className=" w-full h-full ">
        <div className=" max-sm:space-x-0 max-sm:px-5 max-lg:space-x-0 lg:px-[40px] lg:space-x-[50px] xl:px-[80px] flex justify-between items-center mt-[100px] ">
          <figure className=" max-sm:hidden max-lg:hidden lg:shrink-0 ">
            <Image
              src={vehicleImg}
              alt="Publicidad En Movimiento - CNP"
              width={600}
              height={400}
              className=" h-[400px] w-[600px]"
              priority
            />
          </figure>

          {/* Login Form */}
          <div className=" flex max-sm:justify-center max-sm:w-full max-md:justify-center max-lg:justify-center max-lg:w-full max-md:w-full h-auto ">
            <LoginForm />
          </div>
        </div>

        <div className=" flex justify-end max-sm:px5 lg:px-[40px] xl:px-[80px] ">
          <div className=" max-sm:mt-12 max-sm:ml-0 ml-auto w-[250px] ">
            <p className=" text-base font-normal ">Una Empresa del Grupo</p>
            <figure className=" flex flex-col items-center justify-center w-full">
              <Image
                src={"/cnp-logo.png"}
                alt="logo CNP"
                width={150}
                height={100}
                className=" h-full w-auto "
              />
            </figure>
          </div>
        </div>
      </main>
    </div>
  );
}
