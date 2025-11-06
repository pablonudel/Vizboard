"use client"

import { deleteUserAccount } from "@/app/actions/user/user"
import { Button } from "@/components/ui/button"
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useLanguage } from "@/contexts/language-context"
import type { User } from "@prisma/client"
import { signOut } from "next-auth/react"
import { useState } from "react"
import { toast } from "sonner"

export default function DeleteAccountDialog({ user }: { user: User }) {
	const { t } = useLanguage()
	const [inputValue, setInputValue] = useState("")
	const isDisabled = inputValue !== t("delete").toUpperCase() ? true : false

	function handleCancel() {
		setInputValue("")
	}

	async function handleConfirm() {
		try {
			const res = await deleteUserAccount(user.id)
			if (!res.success) {
				toast.error(res.message)
			} else {
				try {
					await signOut({ redirect: false })
					toast.success(res.message)
				} catch (err) {
					console.error("Error logging out after account deletion:", err)
				}
			}
		} catch (error) {
			console.log("Error deleting account:", error)
		}
	}

	return (
		<Dialog onOpenChange={handleCancel}>
			<DialogTrigger asChild>
				<Button variant='destructive'>{t("delete_account_button")}</Button>
			</DialogTrigger>
			<DialogContent className='sm:max-w-[425px]'>
				<DialogHeader>
					<DialogTitle>{t("delete_account_title")}</DialogTitle>
					<DialogDescription>{t("delete_account_warning")}</DialogDescription>
				</DialogHeader>
				<div className='grid gap-4'>
					<div className='grid gap-3'>
						<Label htmlFor='confirm' className='text-center flex flex-col'>
							<p>{t("confirm_account_deletion")}</p>
							<p className='font-semibold bg-destructive text-white p-1 rounded-xs ml-1'>
								{t("delete").toUpperCase()}
							</p>
						</Label>
						<Input
							id='confirm'
							value={inputValue}
							onChange={(e) => setInputValue(e.target.value)}
						/>
					</div>
				</div>
				<DialogFooter>
					<DialogClose asChild>
						<Button variant='outline'>{t("cancel_button")}</Button>
					</DialogClose>
					<Button
						type='submit'
						variant='destructive'
						disabled={isDisabled}
						onClick={handleConfirm}>
						{t("delete_account_button")}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	)
}
