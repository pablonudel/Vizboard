/*
  Warnings:

  - Made the column `order` on table `widgets` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "widgets" ALTER COLUMN "order" SET NOT NULL;
