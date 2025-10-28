import clsx from "clsx";
import { ReactNode } from "react";

export default function TemplatePage({
  children,
  flex,
}: {
  children: ReactNode;
  flex?: string;
}) {
  return (
    <div
      style={{ padding: "0 40px" }}
      className={clsx("h-[800px] page_ ", flex && `${flex}`)}
    >
      {children}
    </div>
  );
}
