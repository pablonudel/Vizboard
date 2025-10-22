"use client"

import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "@/components/ui/form"
import { LoginSchema } from "@/lib/auth/authSchema"
import { zodResolver } from "@hookform/resolvers/zod"
import { signIn } from "next-auth/react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"
import { Button } from "../ui/button"
import { Input } from "../ui/input"
import { CardWrapper } from "./cardWrapper"
import { useRouter } from "next/navigation"

export function LoginForm() {
	const router = useRouter()
	const form = useForm({
		resolver: zodResolver(LoginSchema),
		defaultValues: {
			email: "",
			password: "",
		},
	})

	async function CredentialsLogin(data: z.infer<typeof LoginSchema>) {
		try {
			const result = await signIn("credentials", {
				email: data.email.toLowerCase(),
				password: data.password,
				redirect: false,
			})

			console.log("Login result:", result)

			if (result?.error) {
				if (result.error === "Configuration") {
					const msg =
						"Invalid email or password, or email is registered with Google or GitHub."
					toast.error(msg)
				} else {
					toast.error("An error occurred during login. Please try again.")
				}
				return
			}

			if (result?.ok) {
				router.redirect("/projects")
			}
		} catch (error) {
			console.error("Login error:", error)
			toast.error("An unexpected error occurred. Please try again.")
		}
	}

	return (
		<CardWrapper
			title='Welcome back'
			subtitle='Sign in with your Google or GitHub account'
			formsubtitle='or continue with'
			backButtonHref='/signup'
			backButtonLabel='Sign up'
			backText="Don't have an account?">
			<Form {...form}>
				<form
					onSubmit={form.handleSubmit(CredentialsLogin)}
					className='space-y-6'>
					<div className='space-y-4'>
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
						<FormField
							control={form.control}
							name='password'
							render={({ field }) => (
								<FormItem>
									<FormLabel>Password *</FormLabel>
									<FormControl>
										<Input {...field} type='password' placeholder='••••••••' />
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
					</div>
					<Button type='submit' className='w-full'>
						Sign in
					</Button>
				</form>
			</Form>
		</CardWrapper>
	)
}
