/*
  Warnings:

  - Added the required column `routeId` to the `Report` table without a default value. This is not possible if the table is not empty.
  - Added the required column `contractId` to the `Route` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Report" ADD COLUMN     "routeId" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "Route" ADD COLUMN     "contractId" INTEGER NOT NULL;

-- AddForeignKey
ALTER TABLE "Route" ADD CONSTRAINT "Route_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "Contract"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Report" ADD CONSTRAINT "Report_routeId_fkey" FOREIGN KEY ("routeId") REFERENCES "Route"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
