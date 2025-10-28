/*
  Warnings:

  - You are about to drop the column `expiresAt` on the `Session` table. All the data in the column will be lost.
  - Added the required column `code` to the `Contract` table without a default value. This is not possible if the table is not empty.
  - Added the required column `code` to the `Customer` table without a default value. This is not possible if the table is not empty.
  - Added the required column `code` to the `DailyReport` table without a default value. This is not possible if the table is not empty.
  - Added the required column `code` to the `Report` table without a default value. This is not possible if the table is not empty.
  - Added the required column `code` to the `Route` table without a default value. This is not possible if the table is not empty.
  - Added the required column `code` to the `Seller` table without a default value. This is not possible if the table is not empty.
  - Added the required column `code` to the `User` table without a default value. This is not possible if the table is not empty.
  - Added the required column `code` to the `Vehicle` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Contract" ADD COLUMN     "code" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "Customer" ADD COLUMN     "code" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "DailyReport" ADD COLUMN     "code" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "Report" ADD COLUMN     "code" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "Route" ADD COLUMN     "code" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "Seller" ADD COLUMN     "code" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "Session" DROP COLUMN "expiresAt";

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "code" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "Vehicle" ADD COLUMN     "code" TEXT NOT NULL;
