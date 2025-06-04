"use server"

import { getUserByEmail } from '@/app/actions/user/getUserByEmail';
import prisma from "@/lib/db/prisma";
import { signup } from "@/types/auth";
import bcrypt from 'bcryptjs';

export async function SignUp(data: signup) {
  const email = data.email.toLowerCase();
  const password = data.password;
  const firstName = data.firstName;
  const lastName = data.lastName;

  const existingUser = await getUserByEmail(email);

  if (existingUser) {
    if (existingUser.password === null) {
      return { success: false, message: "This email is already registered with Google or GitHub. Please try signing in with them." };
    }
    return { success: false, message: "This email is already registered." };
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const fullName = `${firstName} ${lastName}`;

  await prisma.user.create({
    data: {
      firstName,
      lastName,
      email,
      password: hashedPassword,
      name: fullName,
    }
  });

  return { success: true, message: "User registered successfully" };
}