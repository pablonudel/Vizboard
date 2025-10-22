"use client"

import { SignUp } from "@/app/actions/auth/signUp"
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "@/components/ui/form"
import { SignupSchema } from "@/lib/auth/authSchema"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import z from "zod"
import { Button } from "../ui/button"
import { Input } from "../ui/input"
import { CardWrapper } from "./cardWrapper"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"

export function SignupForm() {
	const router = useRouter()
	const form = useForm({
		resolver: zodResolver(SignupSchema),
		defaultValues: {
			firstName: "",
			lastName: "",
			email: "",
			password: "",
			repassword: "",
		},
	})

	async function HandleSignup(data: z.infer<typeof SignupSchema>) {
		try {
			const res = await SignUp(data)

			if (res.success) {
				toast.success("Account created successfully!")

				const result = await signIn("credentials", {
					email: data.email,
					password: data.password,
					redirect: false, // ← Importante
				})

				console.log("SignIn result after signup:", result)

				if (result?.error) {
					toast.error(
						"Account created but auto-login failed. Please login manually."
					)
					router.push("/login")
				} else if (result?.ok) {
					router.push("/projects")
				}
			} else {
				toast.error(res.message)
			}
		} catch (error) {
			console.error("Signup error:", error)
			toast.error("An unexpected error occurred. Please try again.")
		}
	}

	return (
		<CardWrapper
			title='Create an account'
			subtitle='Sign up with your Google or GitHub account'
			formsubtitle='or continue with'
			backButtonHref='/login'
			backButtonLabel='Sign in'
			backText='Already have an account?'>
			<Form {...form}>
				<form onSubmit={form.handleSubmit(HandleSignup)} className='space-y-6'>
					<div className='space-y-4'>
						<FormField
							control={form.control}
							name='firstName'
							render={({ field }) => (
								<FormItem>
									<FormLabel>First Name *</FormLabel>
									<FormControl>
										<Input {...field} type='text' placeholder='John' />
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
						<FormField
							control={form.control}
							name='lastName'
							render={({ field }) => (
								<FormItem>
									<FormLabel>Last Name *</FormLabel>
									<FormControl>
										<Input {...field} type='text' placeholder='Doe' />
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
						<FormField
							control={form.control}
							name='email'
							render={({ field }) => (
								<FormItem>
									<FormLabel>Email *</FormLabel>
									<FormControl>
										<Input
											{...field}
											type='email'
											placeholder='johndoe@email.com'
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
						<div className='flex gap-3 items-start'>
							<FormField
								control={form.control}
								name='password'
								render={({ field }) => (
									<FormItem>
										<FormLabel>Password *</FormLabel>
										<FormControl>
											<Input
												{...field}
												type='password'
												placeholder='••••••••'
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
							<FormField
								control={form.control}
								name='repassword'
								render={({ field }) => (
									<FormItem>
										<FormLabel>Confirm Password *</FormLabel>
										<FormControl>
											<Input
												{...field}
												type='password'
												placeholder='••••••••'
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
						</div>
					</div>
					<Button type='submit' className='w-full'>
						Create account
					</Button>
				</form>
			</Form>
		</CardWrapper>
	)
}
