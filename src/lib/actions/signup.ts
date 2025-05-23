import { executeAction } from "./executeAction";
import prisma from "../db/prisma";
import { userSchema } from "../auth/userSchema";
import bcrypt from 'bcryptjs';

export async function signUp(formData: FormData) {
  return executeAction({
    actionFn: async () => {
      const email = formData.get("email");
      const password = formData.get("password");
      const firstName = formData.get("firstName");
      const lastName = formData.get("lastName");

      const validatedData = userSchema.parse({ email, password, firstName, lastName });

      // 1. Hash the password before storing it
      const hashedPassword = await bcrypt.hash(validatedData.password, 10);

      // 2. Compose the 'name' field
      const fullName = `${validatedData.firstName} ${validatedData.lastName}`;

      await prisma.user.create({
        data: {
          firstName: validatedData.firstName,
          lastName: validatedData.lastName,
          email: validatedData.email.toLowerCase(),
          password: hashedPassword,
          name: fullName,
        }
      });

      return { success: true, message: "User created successfully!" };
    }
  });
}