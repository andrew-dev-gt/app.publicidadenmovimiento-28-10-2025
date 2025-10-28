-- DropForeignKey
ALTER TABLE "DailyReport" DROP CONSTRAINT "DailyReport_reportId_fkey";

-- DropForeignKey
ALTER TABLE "Images" DROP CONSTRAINT "Images_dailyreportId_fkey";

-- DropForeignKey
ALTER TABLE "Report" DROP CONSTRAINT "Report_routeId_fkey";

-- DropForeignKey
ALTER TABLE "Route" DROP CONSTRAINT "Route_contractId_fkey";

-- AddForeignKey
ALTER TABLE "Route" ADD CONSTRAINT "Route_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "Contract"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Report" ADD CONSTRAINT "Report_routeId_fkey" FOREIGN KEY ("routeId") REFERENCES "Route"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DailyReport" ADD CONSTRAINT "DailyReport_reportId_fkey" FOREIGN KEY ("reportId") REFERENCES "Report"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Images" ADD CONSTRAINT "Images_dailyreportId_fkey" FOREIGN KEY ("dailyreportId") REFERENCES "DailyReport"("id") ON DELETE CASCADE ON UPDATE CASCADE;
