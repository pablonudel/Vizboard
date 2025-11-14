"use client"

import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
	Dialog,
	DialogContent,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { AlertTriangle, RefreshCw, Trash2 } from "lucide-react"
import { useState } from "react"

interface DeleteProjectDialogProps {
	isOpen: boolean
	onClose: () => void
	onConfirm: () => void
	projectTitle: string
	isDeleting?: boolean
	t: (key: string, params?: Record<string, string>) => string
}

export function DeleteProjectDialog({
	isOpen,
	onClose,
	onConfirm,
	projectTitle,
	isDeleting = false,
	t,
}: DeleteProjectDialogProps) {
	const [inputValue, setInputValue] = useState("")

	const isConfirmDisabled = inputValue !== projectTitle || isDeleting

	const handleConfirm = () => {
		if (inputValue === projectTitle) {
			onConfirm()
			setInputValue("")
		}
	}

	const handleClose = () => {
		setInputValue("")
		onClose()
	}

	return (
		<Dialog open={isOpen} onOpenChange={handleClose}>
			<DialogContent className='sm:max-w-[500px]'>
				<DialogHeader>
					<DialogTitle className='flex items-center gap-2 text-destructive'>
						<Trash2 className='h-5 w-5' />
						{t("delete_project")}
					</DialogTitle>
				</DialogHeader>
				<div className='space-y-4'>
					<Alert variant='destructive'>
						<AlertTriangle className='h-4 w-4' />
						<AlertDescription>
							<strong>{t("warning")}</strong>{" "}
							{t("this_will_permanently_delete")}
							<span className='font-semibold'>
								&ldquo;{projectTitle}&rdquo;
							</span>
							{t("this_action_cannot_be_undone")}
						</AlertDescription>
					</Alert>
					<div className='rounded-lg border bg-muted/50 p-4'>
						<h4 className='font-medium mb-2'>{t("project_details")}</h4>
						<div className='space-y-1 text-sm text-muted-foreground'>
							<div>
								<strong>{t("project_name")}:</strong> {projectTitle}
							</div>
							<div>
								<strong>{t("action")}:</strong> {t("permanent_deletion")}
							</div>
							<div>
								<strong>{t("impact")}:</strong>{" "}
								{t("widgets_connections_will_be_lost")}
							</div>
						</div>
					</div>
					<div className='space-y-2'>
						<Label
							htmlFor='confirm-input'
							className='text-sm font-medium text-center'>
							<p className='w-full'>
								{t("to_confirm_deletion")} <br />
								<span
									className='inline-block font-mono bg-muted px-2 py-1 rounded font-semibold text-destructive select-none'
									style={{ userSelect: "none" }}>
									{projectTitle}
								</span>{" "}
								<br />
								{t("below")}:
							</p>
						</Label>
						<Input
							id='confirm-input'
							value={inputValue}
							onChange={(e) => setInputValue(e.target.value)}
							placeholder={t("type_project_name_to_confirm", {
								project_name: projectTitle,
							})}
							className='font-mono'
							disabled={isDeleting}
							autoComplete='off'
						/>
					</div>
				</div>
				<DialogFooter>
					<Button variant='outline' onClick={handleClose} disabled={isDeleting}>
						{t("cancel")}
					</Button>
					<Button
						variant='destructive'
						onClick={handleConfirm}
						disabled={isConfirmDisabled}
						className='min-w-[120px]'>
						{isDeleting ? (
							<>
								<RefreshCw className='mr-2 h-4 w-4 animate-spin' />
								{t("deleting")}
							</>
						) : (
							<>
								<Trash2 className='mr-2 h-4 w-4' />
								{t("delete_project")}
							</>
						)}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	)
}
