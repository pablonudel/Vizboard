import { executeAction } from "./executeAction";
import prisma from "../db/prisma";
import { userSchema } from "../auth/userSchema";
import bcrypt from 'bcryptjs'; // <--- NEW: Import bcryptjs for password hashing

export async function signUp(formData: FormData) {
  return executeAction({
    actionFn: async () => {
      const email = formData.get("email");
      const password = formData.get("password");
      const firstName = formData.get("firstName"); // <--- NEW: Get firstName from form
      const lastName = formData.get("lastName");   // <--- NEW: Get lastName from form

      // Ensure your userSchema.parse also validates firstName and lastName
      const validatedData = userSchema.parse({ email, password, firstName, lastName });

      // 1. Hash the password before storing it
      const hashedPassword = await bcrypt.hash(validatedData.password, 10); // 10 is a good salt rounds value

      // 2. Compose the 'name' field
      const fullName = `${validatedData.firstName} ${validatedData.lastName}`;

      await prisma.user.create({
        data: {
          firstName: validatedData.firstName,
          lastName: validatedData.lastName,
          // Convert email to lowercase before storing to ensure uniqueness consistency
          email: validatedData.email.toLowerCase(),
          // Store the HASHED password, not plain text
          password: hashedPassword, // <--- IMPORTANT: Use hashed password
          name: fullName, // <--- NEW: Provide the 'name' field
        }
      });
      // Optionally return a success message or the created user's ID
      return { success: true, message: "User created successfully!" };
    }
  });
}