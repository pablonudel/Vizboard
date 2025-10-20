import * as z from "zod"

export const LoginSchema = z.object({
	email: z.string().email({
		message: "Please enter a valid email address",
	}),
	password: z.string().min(8, {
		message: "Password must be at least 8 characters long",
	}),
})

export const SignupSchema = z
	.object({
		firstName: z.string().min(1, {
			message: "First Name is required",
		}),
		lastName: z.string().min(1, {
			message: "Last Name is required",
		}),
		email: z.string().email({
			message: "Please enter a valid email address",
		}),
		password: z.string().min(8, {
			message: "Password must be at least 8 characters long",
		}),
		repassword: z.string().min(8, {
			message: "Password must be at least 8 characters long",
		}),
	})
	.refine((data) => data.password === data.repassword, {
		message: "Passwords must match",
		path: ["repassword"],
	})
