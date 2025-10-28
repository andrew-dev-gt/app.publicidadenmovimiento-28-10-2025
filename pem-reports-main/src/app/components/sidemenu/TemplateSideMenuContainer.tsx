import Image from "next/image";

export default function TemplateSideMenuContainer({
  children,
  isShowMenu,
  setIsShowMenu,
}: {
  children: React.ReactNode;
  isShowMenu: boolean;
  setIsShowMenu: (value: boolean) => void;
}) {
  return (
    <>
      {/* Overlay oscuro cuando el menú está abierto en móviles */}
      {isShowMenu && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setIsShowMenu(false)}
        />
      )}
      <aside
        className={` sidemenu flex flex-col w-full min-h[700px] h-screen bg-bg_sidemenu border-r border-border_high overflow-y-auto
      fixed inset-y-0 left-0 p-4 transform transition-transform duration-300 z-50
      ${isShowMenu ? "translate-x-0" : "-translate-x-full"}
      max-sm:w-64 lg:relative lg:translate-x-0 max-lg:w-64`}
      >
        <figure className=" flex items-start justify-center h-[150px] ">
          <Image
            src={"/logo-pem.png"}
            alt="logo PEM"
            width={150}
            height={100}
            className=" max-h-[90px] w-auto "
          />
        </figure>
        {children}
      </aside>
    </>
  );
}
