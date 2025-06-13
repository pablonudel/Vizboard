"use server"

import prisma from "@/lib/db/prisma";
import { ProjectSchema } from "./projectSchema";

export async function NewProject(userId: string, data:ProjectSchema, encryptedDbAccess: string) {
  const newProject = await prisma.project.create({
    data: {
      userId: userId,
      title: data.title,
      description: data.description,
      dbAccess: encryptedDbAccess,
    },
  });
  return newProject
}

export async function GetUserProjects(userID: string) {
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

export async function GetProject(projectId: string){
  const project = await prisma.project.findUnique({
    where: {id: projectId},
    include: {
      widgets: {
        orderBy: {
          createdAt: 'asc',
        },
      },
    }
  })
  return project
}

export async function GetDBAccess(projectId: string){
  const dbAccess = await prisma.project.findUnique({
    where: {id: projectId},
    select: {
      dbAccess: true,
    }
  })

  return dbAccess
}

export async function SaveDbSchema(projectId: string, dbSchema: unknown) {
  const project = await prisma.project.update({
    where: { id: projectId },
    data: {
      dbSchema: JSON.parse(JSON.stringify(dbSchema)),
      lastIntrospectionAt: new Date(),
    },
  });
  return project
}