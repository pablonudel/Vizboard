-- AlterTable
ALTER TABLE "projects" ADD COLUMN     "hasValidConnections" BOOLEAN,
ADD COLUMN     "lastIntrospectionAt" TIMESTAMP(3);
