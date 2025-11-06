"use client"

import { updateUserName } from "@/app/actions/user/user"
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

export default function UserInfoForm({ user }: { user: User }) {
	const { t } = useLanguage()
	const formSchema = z.object({
		firstName: z.string().min(1, {
			message: "First Name is required",
		}),
		lastName: z.string().min(1, {
			message: "Last Name is required",
		}),
	})

	const form = useForm<z.infer<typeof formSchema>>({
		resolver: zodResolver(formSchema),
		defaultValues: {
			firstName: user.firstName ?? "",
			lastName: user.lastName ?? "",
		},
	})

	async function onSubmit(data: z.infer<typeof formSchema>) {
		try {
			const res = await updateUserName(user.id, data)
			if (!res.success) {
				toast.error(res.message)
			} else {
				toast.success(res.message)
			}
		} catch (error) {
			console.error("Error updating user name:", error)
			toast.error("An unexpected error occurred")
		}
	}

	return (
		<Form {...form}>
			<form onSubmit={form.handleSubmit(onSubmit)} className='space-y-4'>
				<div className='flex flex-col md:flex-row justify-between items-start w-full gap-4'>
					<FormField
						control={form.control}
						name='firstName'
						render={({ field }) => (
							<FormItem className='w-full'>
								<FormLabel>{t("first_name_label")}</FormLabel>
								<FormControl>
									<Input {...field} type='text' />
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
					<FormField
						control={form.control}
						name='lastName'
						render={({ field }) => (
							<FormItem className='w-full'>
								<FormLabel>{t("last_name_label")}</FormLabel>
								<FormControl>
									<Input {...field} type='text' />
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
				</div>
				<Button type='submit' className='float-right'>
					{t("save_changes_button")}
				</Button>
			</form>
		</Form>
	)
}
