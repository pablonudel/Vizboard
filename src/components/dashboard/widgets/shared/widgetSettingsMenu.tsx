import { deleteWidgetAction } from "@/app/actions/dashboard/index"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
	Dialog,
	DialogContent,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog"
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Separator } from "@/components/ui/separator"
import { useLanguage } from "@/contexts/language-context"
import { useDialogActions } from "@/store/dashboard/widgetDialogStore"
import { useWidgetsStore } from "@/store/dashboard/widgetsStore"
import type { Widget } from "@/types/dashboard/shared"
import { Widget as PrismaWidget } from "@prisma/client"
import {
	AlertCircle,
	Edit,
	EllipsisVertical,
	RefreshCw,
	Trash2,
} from "lucide-react"
import { usePathname } from "next/navigation"
import { useState } from "react"
import { toast } from "sonner"

export default function WidgetSettingsMenu({
	widget,
	onRefresh,
}: {
	widget: Widget | PrismaWidget
	onRefresh?: () => Promise<void> | void
}) {
	const { t } = useLanguage()
	const pathname = usePathname()
	const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
	const [isDeleting, setIsDeleting] = useState(false)
	const [isRefreshing, setIsRefreshing] = useState(false)
	const { openEditDialog } = useDialogActions()
	const { fetchWidgets } = useWidgetsStore()
	const isPublicDashboard = pathname?.startsWith("/public/")

	const handleRefresh = async () => {
		if (!onRefresh) return
		setIsRefreshing(true)
		try {
			await onRefresh()
			toast.success(t("refresh_success"))
		} catch (error) {
			console.error("Error refreshing data:", error)
			toast.error(t("refresh_error"))
		} finally {
			setIsRefreshing(false)
		}
	}

	const handleDelete = async () => {
		setIsDeleting(true)
		try {
			const result = await deleteWidgetAction(widget.id)
			if (result.success) {
				await fetchWidgets(widget.projectId)
				setDeleteDialogOpen(false)
			} else {
				console.error("Error deleting widget:", result.error)
			}
		} catch (error) {
			console.error("Error deleting widget:", error)
		} finally {
			setIsDeleting(false)
		}
	}

	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<Button
					variant='ghost'
					size='sm'
					className='h-8 w-8 p-0 hover:bg-muted'>
					<EllipsisVertical size={16} />
					<span className='sr-only'>{t("open_widget_settings")}</span>
				</Button>
			</DropdownMenuTrigger>
			<DropdownMenuContent className='w-56' align='end'>
				{/* Edit option - only in private dashboards */}
				{!isPublicDashboard && (
					<DropdownMenuItem
						onClick={() => {
							openEditDialog(widget as PrismaWidget)
						}}
						className='cursor-pointer'>
						<Edit className='mr-2 h-4 w-4' />
						<span>{t("edit_widget")}</span>
					</DropdownMenuItem>
				)}

				{/* Refresh option - always available if onRefresh provided */}
				{onRefresh && (
					<DropdownMenuItem
						onClick={handleRefresh}
						disabled={isRefreshing}
						className='cursor-pointer'>
						<RefreshCw
							className={`mr-2 h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`}
						/>
						<span>{isRefreshing ? t("refreshing") : t("refresh_data")}</span>
					</DropdownMenuItem>
				)}

				{/* Separator and Delete option - only in private dashboards */}
				{!isPublicDashboard && (
					<>
						<Separator />
						<Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
							<DialogTrigger asChild>
								<DropdownMenuItem
									className='cursor-pointer text-destructive focus:text-destructive'
									onClick={(e) => {
										e.stopPropagation()
										setDeleteDialogOpen(true)
									}}
									onSelect={(e) => e.preventDefault()}>
									<Trash2 className='mr-2 h-4 w-4 text-destructive' />
									<span>{t("delete_widget")}</span>
								</DropdownMenuItem>
							</DialogTrigger>
							<DialogContent className='sm:max-w-[500px]'>
								<DialogHeader>
									<DialogTitle className='flex items-center gap-2 text-destructive'>
										<Trash2 className='h-5 w-5' />
										{t("delete_widget")}
									</DialogTitle>
								</DialogHeader>
								<div className='space-y-4'>
									<Alert>
										<AlertCircle className='h-4 w-4' />
										<AlertDescription>
											{t("delete_widget_warning", { name: widget.title })}
										</AlertDescription>
									</Alert>
									<div className='rounded-lg border bg-muted/50 p-4'>
										<h4 className='font-medium mb-2'>{t("widget_details")}</h4>
										<div className='space-y-1 text-sm text-muted-foreground'>
											<div>
												<strong>{t("type")}:</strong> {widget.type}
											</div>
											<div>
												<strong>{t("description")}:</strong>{" "}
												{widget.description || t("no_description")}
											</div>
											<div>
												<strong>{t("created")}:</strong>{" "}
												{new Date(widget.createdAt).toLocaleDateString()}
											</div>
										</div>
									</div>
								</div>
								<DialogFooter>
									<Button
										variant='outline'
										onClick={() => setDeleteDialogOpen(false)}
										disabled={isDeleting}>
										{t("cancel")}
									</Button>
									<Button
										variant='destructive'
										onClick={handleDelete}
										disabled={isDeleting}
										className='min-w-[100px]'>
										{isDeleting ? (
											<>
												<RefreshCw className='mr-2 h-4 w-4 animate-spin' />
												{t("deleting")}
											</>
										) : (
											<>
												<Trash2 className='mr-2 h-4 w-4' />
												{t("delete")}
											</>
										)}
									</Button>
								</DialogFooter>
							</DialogContent>
						</Dialog>
					</>
				)}
			</DropdownMenuContent>
		</DropdownMenu>
	)
}
