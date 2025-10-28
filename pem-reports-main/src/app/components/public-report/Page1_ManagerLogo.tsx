// import Image from "next/image";
import TemplatePage from "./TemplatePage";

export default function Page1_ManagerLogo({
  imagePath,
  imageAlt,
}: {
  imagePath: string;
  imageAlt: string;
}) {
  return (
    <TemplatePage flex=" flex items-center justify-center ">
      <img
        src={imagePath}
        alt={imageAlt}
        width={200}
        height={50}
        className=" w-[70%] "
      />
    </TemplatePage>
  );
}
