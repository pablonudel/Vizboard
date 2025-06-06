"use server"

import prisma from "@/lib/db/prisma";

export async function SaveDbSchema(projectId: string, dbSchema: unknown) {
  const project = await prisma.project.update({
    where: { id: projectId },
    data: {
      dbSchema: JSON.parse(JSON.stringify(dbSchema)),
      lastIntrospectionAt: new Date(),
    },
  });
  if (!project) {
    throw new Error("Project not found");
  }
  return project;
}