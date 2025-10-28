import { DailyReport } from "@/types/types";
import { create } from "zustand";
import { persist } from "zustand/middleware";

interface DailyReportImagesState {
  dailyreport: null | DailyReport;
  setDailyreport: (dailyreport: DailyReport) => void;
  clearDailyreport: () => void;
}

export const useDailyreportImagesStore = create<DailyReportImagesState>()(
  persist(
    (set) => ({
      dailyreport: null,
      setDailyreport: (dailyreport) => set({ dailyreport }),
      clearDailyreport: () => set({ dailyreport: null }),
    }),
    {
      name: "newdailyreport",
    }
  )
);
