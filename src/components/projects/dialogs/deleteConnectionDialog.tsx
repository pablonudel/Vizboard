"use client"

import {
	Dialog,
	DialogContent,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Trash2, RefreshCw } from "lucide-react"

interface DeleteConnectionDialogProps {
	isOpen: boolean
	onClose: () => void
	onConfirm: () => void
	connectionTitle: string
	isDeleting?: boolean
	t: (key: string, params?: Record<string, string>) => string
}

export function DeleteConnectionDialog({
	isOpen,
	onClose,
	onConfirm,
	connectionTitle,
	isDeleting = false,
	t,
}: DeleteConnectionDialogProps) {
	return (
		<Dialog open={isOpen} onOpenChange={onClose}>
			<DialogContent className='sm:max-w-[500px]'>
				<DialogHeader>
					<DialogTitle className='flex items-center gap-2 text-destructive'>
						<Trash2 className='h-5 w-5' />
						{t("remove_connection")}
					</DialogTitle>
				</DialogHeader>
				<div className='space-y-4'>
					<p>
						{t("remove_connection_warning", { connection: connectionTitle })}
					</p>
				</div>
				<DialogFooter>
					<Button variant='outline' onClick={onClose} disabled={isDeleting}>
						{t("cancel")}
					</Button>
					<Button
						variant='destructive'
						onClick={onConfirm}
						className='min-w-[120px]'>
						{isDeleting ? (
							<>
								<RefreshCw className='mr-2 h-4 w-4 animate-spin' />
								{t("deleting")}
							</>
						) : (
							<>
								<Trash2 className='mr-2 h-4 w-4' />
								{t("remove_connection")}
							</>
						)}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	)
}
