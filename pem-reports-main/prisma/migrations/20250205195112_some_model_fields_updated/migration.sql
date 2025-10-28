/*
  Warnings:

  - The `contractNumber` column on the `Customer` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- AlterTable
ALTER TABLE "Customer" ALTER COLUMN "representative" DROP NOT NULL,
DROP COLUMN "contractNumber",
ADD COLUMN     "contractNumber" INTEGER NOT NULL DEFAULT 0;
