// import Image from "next/image";
import TemplatePage from "./TemplatePage";

export default function Page2_CustomerLogo({
  reportName,
  customerLogoPath,
  customerLogoAlt,
  managerLogoPath,
  managerLogoAlt,
}: {
  reportName: string;
  customerLogoPath: string;
  customerLogoAlt: string;
  managerLogoPath: string;
  managerLogoAlt: string;
}) {
  return (
    <TemplatePage flex=" ">
      <div className=" h-full ">
        <div className=" h-[70px] text-center text-4xl ">
          <p>{reportName}</p>
        </div>
        <div className=" h-[calc(100%-100px)] flex flex-col justify-between items-center ">
          <figure className=" flex justify-center items-center w-full h-[90%] ">
            <img
              // src={managerLogoPath}
              src={`/api/image-proxy?url=${encodeURIComponent(
                customerLogoPath
              )}`}
              alt={customerLogoAlt}
              width={200}
              height={50}
              className=" w-auto h-[80%] "
            />
          </figure>
          <div className=" flex justify-start items-center w-full h-[10%] ">
            <img
              src={managerLogoPath}
              alt={managerLogoAlt}
              width={200}
              height={50}
              className=""
            />
          </div>
        </div>
      </div>
    </TemplatePage>
  );
}
