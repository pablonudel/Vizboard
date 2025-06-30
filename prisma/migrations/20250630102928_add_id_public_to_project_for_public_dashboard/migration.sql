/*
  Warnings:

  - A unique constraint covering the columns `[idPublic]` on the table `projects` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "projects" ADD COLUMN     "idPublic" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "projects_idPublic_key" ON "projects"("idPublic");
