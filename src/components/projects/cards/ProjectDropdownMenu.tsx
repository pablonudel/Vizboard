import {
	DropdownMenu,
	DropdownMenuTrigger,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import { EllipsisVertical } from "lucide-react"
import { useState } from "react"
import { ShareProjectDialog } from "../dialogs/shareProjectDialog"
import { Button } from "@/components/ui/button"
import {
	MoreHorizontal,
	Eye,
	EyeOff,
	BarChart2,
	Database,
	Edit,
	Trash2,
} from "lucide-react"

export function ProjectDropdownMenu({
	onEdit,
	onRevalidate,
	onRegenerateSchemas,
	onDelete,
	isRegeneratingSchemas,
	validConnections,
	project,
	onPublicChange,
	dialogOpen,
	setDialogOpen,
	t,
}: {
	onEdit: () => void
	onRevalidate: () => void
	onRegenerateSchemas: () => void
	onDelete: () => void
	isRegeneratingSchemas: boolean
	validConnections: number
	project: { id: string; isPublic: boolean; idPublic?: string | null }
	onPublicChange: (isPublic: boolean) => Promise<void>
	onRegeneratePublicId: () => Promise<void>
	dialogOpen?: boolean
	setDialogOpen?: (open: boolean) => void
}) {
	// Allow dialogOpen to be controlled externally or internally
	const [internalDialogOpen, setInternalDialogOpen] = useState(false)
	const dialogOpenFinal =
		typeof dialogOpen === "boolean" ? dialogOpen : internalDialogOpen
	const setDialogOpenFinal = setDialogOpen || setInternalDialogOpen

	const [loading, setLoading] = useState(false)
	const publicUrl =
		project && project.idPublic && typeof window !== "undefined"
			? `${window.location.origin}/public/${project.idPublic}`
			: ""

	if (!project) {
		return (
			<DropdownMenu>
				<DropdownMenuTrigger asChild>
					<EllipsisVertical size={18} />
				</DropdownMenuTrigger>
				<DropdownMenuContent className='w-48' align='end'>
					<DropdownMenuItem disabled>Loading project...</DropdownMenuItem>
				</DropdownMenuContent>
			</DropdownMenu>
		)
	}

	const handleSwitch = async (checked: boolean) => {
		setLoading(true)
		await onPublicChange(checked)
		setLoading(false)
	}

	const handleShareMenuItem = (e: React.MouseEvent) => {
		e.preventDefault()
		setTimeout(() => setDialogOpenFinal(true), 0)
	}

	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<Button variant='ghost' size='icon' className='h-8 w-8'>
					<MoreHorizontal className='h-4 w-4' />
					<span className='sr-only'>Open menu</span>
				</Button>
			</DropdownMenuTrigger>
			<DropdownMenuContent className='w-56' align='end'>
				{validConnections > 0 && (
					<div
						className={`flex items-center font-semibold text-sm px-2 py-2 rounded transition-colors focus:outline-none focus:ring-0 focus:ring-offset-0 mb-2 cursor-default
					${
						project.isPublic
							? "bg-green-700 hover:bg-green-800 text-white"
							: "bg-orange-700 hover:bg-orange-800 text-white"
					}
					`}
						onClick={handleShareMenuItem}
						disabled={validConnections === 0}>
						<span className='flex items-center gap-2 flex-1'>
							{project.isPublic ? (
								<Eye size={16} strokeWidth={2} />
							) : (
								<EyeOff size={16} strokeWidth={2} />
							)}
							{project.isPublic ? t("make_private") : t("make_public")}
						</span>
						<span className={`text-xs font-bold uppercase opacity-80 ml-2`}>
							{project.isPublic ? t("public") : t("private")}
						</span>
					</div>
				)}

				<ShareProjectDialog
					open={dialogOpenFinal}
					setOpen={setDialogOpenFinal}
					project={project}
					loading={loading}
					handleSwitch={handleSwitch}
					publicUrl={publicUrl}
					t={t}
				/>
				<DropdownMenuItem onClick={onEdit}>
					<Edit className='mr-2 h-4 w-4 text-black dark:text-white' />
					{t("edit_project")}
				</DropdownMenuItem>
				<DropdownMenuItem onClick={onRevalidate}>
					<Database className='mr-2 h-4 w-4 text-black dark:text-white' />
					{t("check_db_connections")}
				</DropdownMenuItem>
				<DropdownMenuItem
					onClick={onRegenerateSchemas}
					disabled={isRegeneratingSchemas || validConnections === 0}>
					<BarChart2 className='mr-2 h-4 w-4 text-black dark:text-white' />
					{isRegeneratingSchemas ? t("regenerating") : t("regenerate_schemas")}
				</DropdownMenuItem>
				<DropdownMenuSeparator />
				<DropdownMenuItem onClick={onDelete} className='text-destructive'>
					<Trash2 className='mr-2 h-4 w-4 text-destructive' />
					{t("delete_project")}
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	)
}
