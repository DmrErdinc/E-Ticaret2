/*
  Warnings:

  - You are about to drop the column `iyzicoConvId` on the `payments` table. All the data in the column will be lost.
  - You are about to drop the column `iyzicoPaymentId` on the `payments` table. All the data in the column will be lost.
  - You are about to drop the column `iyzicoToken` on the `payments` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "payments" DROP COLUMN "iyzicoConvId",
DROP COLUMN "iyzicoPaymentId",
DROP COLUMN "iyzicoToken",
ADD COLUMN     "providerConvId" TEXT,
ADD COLUMN     "providerPaymentId" TEXT,
ADD COLUMN     "providerToken" TEXT;
