"use server"

import prisma from "@/lib/db/prisma";

export async function ListUserProjects(userID: string) {
  const user = await prisma.user.findUnique({
    where: {
      id: userID,
    },
    include: {
      projects: true
    }
  })
  return user?.projects
}