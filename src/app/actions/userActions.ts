"use server"

import prisma from "@/lib/db/prisma";

export async function getUserByEmail(email: string) {
  const user = await prisma.user.findUnique({
    where: {email: email}
  })

  return user
}