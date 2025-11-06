"use client"

import { updateUserEmail } from "@/app/actions/user/user"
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

export default function UserEmailForm({ user }: { user: User }) {
	const { t } = useLanguage()
	const formSchema = z.object({
		email: z.string().email({ message: "Invalid email address" }),
	})
	const form = useForm<z.infer<typeof formSchema>>({
		resolver: zodResolver(formSchema),
		defaultValues: {
			email: user.email ?? "",
		},
	})

	async function onSubmit(data: z.infer<typeof formSchema>) {
		try {
			const res = await updateUserEmail(user.id, data)
			if (!res.success) {
				toast.error(res.message)
			} else {
				toast.success(res.message)
			}
		} catch (error) {
			console.error("Error updating user email:", error)
			toast.error("An unexpected error occurred")
		}
	}
	return (
		<Form {...form}>
			<form onSubmit={form.handleSubmit(onSubmit)} className='space-y-4'>
				<FormField
					control={form.control}
					name='email'
					render={({ field }) => (
						<FormItem>
							<FormLabel>{t("email_label")}</FormLabel>
							<FormControl>
								<Input {...field} type='text' />
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>
				<Button type='submit' className='float-right'>
					{t("change_email_button")}
				</Button>
			</form>
		</Form>
	)
}
