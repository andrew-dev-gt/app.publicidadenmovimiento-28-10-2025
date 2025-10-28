import { Skeleton } from "@/components/ui/skeleton";

export const HeaderUserNameSkeleton = () => (
  <div className=" flex items-center py-1 px-2 ">
    <div className=" flex flex-col justify-end items-end mr-2 ">
      <Skeleton className=" mb-2 w-[100px] h-[18px] " />
      <Skeleton className=" w-[150px] h-[20px] " />
    </div>
    <span className="w-[44px] h-[44px] mr-l text-menu_item">
      <Skeleton className=" w-[44px] h-[44px] rounded-full " />
    </span>
  </div>
);

export const HeaderMenuNameSkeleton = () => (
  <div>
    <Skeleton className=" h-[44px] w-[150px] " />
  </div>
);
