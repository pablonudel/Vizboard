/*
  Warnings:

  - You are about to drop the `database_connections` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `dbAccess` to the `projects` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "database_connections" DROP CONSTRAINT "database_connections_projectId_fkey";

-- AlterTable
ALTER TABLE "projects" ADD COLUMN     "dbAccess" JSONB NOT NULL,
ADD COLUMN     "dbSchema" JSONB,
ADD COLUMN     "lastIntrospectionAt" TIMESTAMP(3);

-- DropTable
DROP TABLE "database_connections";
