"use client";
import { useCurrentMenuStore } from "@/stores/menu.store";
import { UserCircleIcon } from "./Icons/Icons";
import { useSessionStore } from "@/stores/session.store";
import {
  HeaderMenuNameSkeleton,
  HeaderUserNameSkeleton,
} from "./skeletons/SkeletonsUI";
import { PanelLeft } from "lucide-react";
import { useSidemenuStore } from "@/stores/sidemenu.store";

export default function Header() {
  const { currentMenuName } = useCurrentMenuStore();
  const { session: user } = useSessionStore();
  const { isShowMenu, setIsShowMenu } = useSidemenuStore();

  return (
    <div className=" header flex items-center justify-between pr-[20px] h-full bg-bg_header border-b border-border_high overflow-x-hidden ">
      <div className=" flex items-center pl-2 ">
        <PanelLeft
          size={24}
          className=" max-lg:block lg:hidden text-subtitle cursor-pointer hover:bg-slate-50 "
          onClick={() => setIsShowMenu(!isShowMenu)}
        />
        <div className=" max-sm:text-2xl max-sm:ml-[10px] ml-[20px] font-oswald text-4xl text-title ">
          {currentMenuName ? (
            <h2>{currentMenuName}</h2>
          ) : (
            <HeaderMenuNameSkeleton />
          )}
        </div>
      </div>
      {user ? (
        <div className=" flex items-center py-1 max-sm:px-2 max-sm:border border-border_high rounded ">
          <div className=" mr-2 text-end ">
            <p className=" max-sm:text-base text-title text-lg ">
              {user?.name} {user?.lastname}
            </p>
            <span className=" max-sm:hidden max-sm:font-bold text-sm text-subtitle ">
              {user?.email}
            </span>
          </div>
          <span className=" max-sm:hidden w-[44px] h-[44px] mr-l text-menu_item">
            <UserCircleIcon />
          </span>
        </div>
      ) : (
        <HeaderUserNameSkeleton />
      )}
    </div>
  );
}
