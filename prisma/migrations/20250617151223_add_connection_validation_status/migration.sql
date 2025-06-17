-- AlterTable
ALTER TABLE "dbconnections" ADD COLUMN     "isValid" BOOLEAN,
ADD COLUMN     "validationError" TEXT;
