import { Skeleton } from "@/components/ui/skeleton";

export default function SkeletonSidemenu() {
  return (
    <div className=" sidemenu flex flex-col px-4 py-4 h-screen w-full ">
      <Skeleton className=" mx-auto mb-16 w-[150px] h-[70px]" />
      <div className=" flex items-center mb-8 space-x-4 ">
        <Skeleton className=" w-[24px] h-[24px] rounded-full " />
        <Skeleton className=" w-[80px] h-4 " />
      </div>
      <div className=" flex items-center mb-8 space-x-4 ">
        <Skeleton className=" w-[24px] h-[24px] rounded-full " />
        <Skeleton className=" w-[80px] h-4 " />
      </div>
      <div className=" flex items-center mb-8 space-x-4 ">
        <Skeleton className=" w-[24px] h-[24px] rounded-full " />
        <Skeleton className=" w-[80px] h-4 " />
      </div>
      <div className=" flex items-center mb-8 space-x-4 ">
        <Skeleton className=" w-[24px] h-[24px] rounded-full " />
        <Skeleton className=" w-[80px] h-4 " />
      </div>
      <div className=" flex items-center mb-8 space-x-4 ">
        <Skeleton className=" w-[24px] h-[24px] rounded-full " />
        <Skeleton className=" w-[80px] h-4 " />
      </div>
      <div className=" h-auto grow " />
      <div className=" flex items-center mb-8 space-x-4 ">
        <Skeleton className=" w-[24px] h-[24px] rounded-full " />
        <Skeleton className=" w-[80px] h-4 " />
      </div>
    </div>
  );
}
