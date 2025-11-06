"use client"

import { updateUserPassword } from "@/app/actions/user/user"
import { Button } from "@/components/ui/button"
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { useLanguage } from "@/contexts/language-context"
import { zodResolver } from "@hookform/resolvers/zod"
import type { User } from "@prisma/client"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import z from "zod"

export default function UserPasswordForm({ user }: { user: User }) {
	const { t } = useLanguage()
	const formSchema = z.object({
		currentPassword: z.string().min(8, {
			message: "Password must be at least 8 characters long",
		}),
		newPassword: z.string().min(8, {
			message: "Password must be at least 8 characters long",
		}),
	})

	const form = useForm<z.infer<typeof formSchema>>({
		resolver: zodResolver(formSchema),
		defaultValues: {
			currentPassword: "",
			newPassword: "",
		},
	})

	async function onSubmit(data: z.infer<typeof formSchema>) {
		try {
			const res = await updateUserPassword(user.id, user.password, data)
			if (!res.success) {
				form.reset()
				toast.error(res.message)
			} else {
				form.reset()
				toast.success(res.message)
			}
		} catch (error) {
			console.error("Error updating user password:", error)
			toast.error("An unexpected error occurred")
		}
	}
	return (
		<Form {...form}>
			<form onSubmit={form.handleSubmit(onSubmit)} className='space-y-4'>
				<div className='flex flex-col md:flex-row justify-between items-start w-full gap-4'>
					<FormField
						control={form.control}
						name='currentPassword'
						render={({ field }) => (
							<FormItem className='w-full'>
								<FormLabel>{t("current_password_label")}</FormLabel>
								<FormControl>
									<Input {...field} type='password' />
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
					<FormField
						control={form.control}
						name='newPassword'
						render={({ field }) => (
							<FormItem className='w-full'>
								<FormLabel>{t("new_password_label")}</FormLabel>
								<FormControl>
									<Input {...field} type='password' />
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
				</div>
				<Button type='submit' className='float-right'>
					{t("update_password_button")}
				</Button>
			</form>
		</Form>
	)
}
