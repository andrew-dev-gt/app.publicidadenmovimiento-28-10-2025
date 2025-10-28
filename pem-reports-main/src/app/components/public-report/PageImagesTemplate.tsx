// * ORIGINAL CODE
import { format } from "date-fns";
import TemplatePage from "./TemplatePage";
import { Images } from "@/types/types";
import clsx from "clsx";

export default function PageImagesTemplate({
  managerLogoPath,
  managerLogoAlt,
  dailyReportLocation,
  dailyReportDate,
  showDate = false,
  images,
  gridColumns,
}: {
  managerLogoPath: string;
  managerLogoAlt: string;
  dailyReportLocation: string;
  dailyReportDate: Date;
  showDate?: boolean;
  images: Images[];
  gridColumns: number;
}) {

  return (
    <TemplatePage flex=" flex flex-col justify-between items-center ">
      {/* Header of the first page of one daily report update */}
      <div className=" flex items-center justify-between h-[100px] w-full ">
        <img
          src={managerLogoPath}
          alt={managerLogoAlt}
          width={200}
          height={50}
          // crossOrigin="anonymous"
        />
        {showDate && (
          <div className=" text-end text-subtitle ">
            <p className=" text-3xl ">{dailyReportLocation}</p>
            <span className=" text-lg text-subtitle ">
              {format(new Date(dailyReportDate), "dd/MM/yyyy")}
            </span>
          </div>
        )}
      </div>
      <div className=" flex items-center justify-center h-[calc(100vh-150px)] 100px)] ">
        <div
          className={clsx(
            "grid",
            gridColumns === 5 ? "grid-cols-5" : "grid-cols-3",
            "grid-rows-3 max-h-[80vh] my-10 w-full overflow-hidden "
          )}
        >
          {images.map((image: Images) => (
            <img
              // className=" w-full h-full object-cover max-w-full max-h-full rounded-lg"
              className="w-full hfull object-cover max-w-full h-[calc(80vh/3)] rounded-lg"
              // style={imageStyle}

              // src={`${process.env.NEXT_PUBLIC_BASE_URL}${image.image_url}`} // this is 'cause the images are stored in local (/public/images)
              src={image.image_url} // this is 'cause the images are stored in Digital Ocean Spaces
              // src={`/api/image-proxy?url=${encodeURIComponent(
              //   image.image_url
              // )}`}
              alt={image.image_url}
              // width={200} ! this is not working
              // height={100} ! this is not working
              key={image.image_url}
              crossOrigin="anonymous"
              loading="eager"
            />
            // <Image
            //   className=" w-full h-full object-cover max-w-full max-h-full rounded-lg"
            //   src={image.image_url} // this is 'cause the images are stored in Digital Ocean Spaces
            //   alt={image.image_url}
            //   width={200}
            //   height={100}
            //   key={image.image_url}
            //   // crossOrigin="anonymous"
            // />
          ))}
        </div>
      </div>
    </TemplatePage>
  );
}
