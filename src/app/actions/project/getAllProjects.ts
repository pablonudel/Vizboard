"use server"

import prisma from "@/lib/db/prisma";

export async function GetAllProjects(userID: string) {
  const user = await prisma.user.findUnique({
    where: {
      id: userID,
    },
    include: {
      projects: {
        orderBy: {
          updatedAt: 'desc',
        },
      },
    }
  })
  return user?.projects
}