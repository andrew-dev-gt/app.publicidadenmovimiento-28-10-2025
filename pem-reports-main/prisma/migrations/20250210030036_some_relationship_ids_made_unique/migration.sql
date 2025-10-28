/*
  Warnings:

  - A unique constraint covering the columns `[customerId]` on the table `Contract` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[reportId]` on the table `DailyReport` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[dailyreportId]` on the table `Images` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[routeId]` on the table `Report` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[contractId]` on the table `Route` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[userId]` on the table `Route` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "Contract_customerId_key" ON "Contract"("customerId");

-- CreateIndex
CREATE UNIQUE INDEX "DailyReport_reportId_key" ON "DailyReport"("reportId");

-- CreateIndex
CREATE UNIQUE INDEX "Images_dailyreportId_key" ON "Images"("dailyreportId");

-- CreateIndex
CREATE UNIQUE INDEX "Report_routeId_key" ON "Report"("routeId");

-- CreateIndex
CREATE UNIQUE INDEX "Route_contractId_key" ON "Route"("contractId");

-- CreateIndex
CREATE UNIQUE INDEX "Route_userId_key" ON "Route"("userId");
