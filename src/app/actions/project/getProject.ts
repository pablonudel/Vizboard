"use server"

import prisma from "@/lib/db/prisma";

export async function GetProject(projectId: string){
  try {
    const project = await prisma.project.findUnique({
      where: {id: projectId},
      include: {
        widgets: true,
      }
    })
    return project
  } catch (error) {
    console.log(error);
  }
}