/*
  Warnings:

  - You are about to drop the column `hasValidConnections` on the `projects` table. All the data in the column will be lost.
  - You are about to drop the column `validConnectionsCount` on the `projects` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "projects" DROP COLUMN "hasValidConnections",
DROP COLUMN "validConnectionsCount";
