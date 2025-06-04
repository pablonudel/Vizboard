-- AlterTable
ALTER TABLE "projects" ADD COLUMN     "isPublic" BOOLEAN NOT NULL DEFAULT false,
ALTER COLUMN "lastIntrospectionAt" DROP NOT NULL,
ALTER COLUMN "lastIntrospectionAt" DROP DEFAULT;
