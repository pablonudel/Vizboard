"use server"

import prisma from "@/lib/db/prisma";

export async function GetDBAccess(projectId: string){
  const dbAccess = await prisma.project.findUnique({
    where: {id: projectId},
    select: {
      dbAccess: true,
    }
  })

  return dbAccess
}