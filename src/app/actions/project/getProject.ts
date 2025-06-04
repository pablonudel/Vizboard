"use server"

import prisma from "@/lib/db/prisma";

export async function GetProject(projectId: string, userId:string){
  const project = await prisma.project.findUnique({
    where: {id: projectId, userId: userId}
  })

  return project
}