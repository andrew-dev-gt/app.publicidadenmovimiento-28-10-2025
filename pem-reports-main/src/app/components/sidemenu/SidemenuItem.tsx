import { useCurrentMenuStore } from "@/stores/menu.store";
import { useSidemenuStore } from "@/stores/sidemenu.store";
import clsx from "clsx";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React from "react";

export default function SidemenuItem({
  icon,
  title,
  href,
}: {
  icon: React.ReactNode;
  title: string;
  href: string;
}) {
  const { setCurrentMenuName } = useCurrentMenuStore();
  const { setIsShowMenu } = useSidemenuStore();
  const pathname = usePathname();
  const isActive = pathname.includes(href.split("?")[0]); // pathname === href; | use split to remove the query params
  return (
    <Link
      onClick={() => {
        setCurrentMenuName(title);
        setIsShowMenu(false); // close the menu before open the new one
      }}
      href={href}
      className={clsx(
        "flex items-center justify-start my-2 w-full h-[44px] px-[20px] text-menu_item hover:text-primary_ ",
        isActive && "text-primary_"
      )}
    >
      <span className="w-[28px] h-[28px] mr-4">{icon}</span>
      <span>{title}</span>
    </Link>
  );
}
