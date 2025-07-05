import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover"
import { Card, CardContent } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { useProjectDraftStore } from "@/store/projects/projectDraftStore"
import { Pencil, Trash } from "lucide-react"
import { useState } from "react"
import ConnectionForm from "./connectionForm"

// Accept t as prop and pass to ConnectionForm
type Props = { t: (key: string, params?: Record<string, string>) => string }

export default function ProjectConnectionsManager({ t }: Props) {
	const connections = useProjectDraftStore((state) => state.draft.connections)
	const removeConnection = useProjectDraftStore(
		(state) => state.removeConnection
	)
	const editingConnectionId = useProjectDraftStore(
		(state) => state.editingConnectionId
	)
	const setEditingConnectionId = useProjectDraftStore(
		(state) => state.setEditingConnectionId
	)

	const [popoverOpen, setPopoverOpen] = useState(false)

	const handleEdit = (id: string) => {
		setEditingConnectionId(id)
		setPopoverOpen(true)
	}

	const handleAdd = () => {
		setEditingConnectionId(null)
		setPopoverOpen(true)
	}

	const handleClose = () => {
		setPopoverOpen(false)
		setEditingConnectionId(null)
	}

	// When editing pass an empty string to the form
	const editingConnection = connections.find(
		(c) => c.id === editingConnectionId
	)
		? {
				...connections.find((c) => c.id === editingConnectionId)!,
				password:
					connections.find((c) => c.id === editingConnectionId)!.password ===
					"KEEP_CURRENT_PASSWORD"
						? ""
						: connections.find((c) => c.id === editingConnectionId)!.password,
		  }
		: undefined

	return (
		<div>
			{connections.length > 0 && (
				<Label className='mb-2'>{t("database_connections")}</Label>
			)}
			{connections.length > 0 && (
				<Card className='mb-4'>
					<CardContent>
						<ScrollArea className='h-[140px] pr-2'>
							{connections.map((conn, idx) => (
								<div key={conn.id + "-container"}>
									<div className='flex items-center gap-2 justify-between h-10'>
										<div className='flex items-center gap-2'>
											<p>{conn.title}</p>
											<Badge
												variant={
													conn.status === "valid"
														? "primary"
														: conn.status === "invalid"
														? "destructive"
														: "secondary"
												}
												className={`text-xs
						  ${conn.status === "valid" ? "bg-green-600 text-white" : ""}
						`}>
												{conn.status === "valid"
													? t("valid_access")
													: conn.status === "invalid"
													? t("invalid_access")
													: t("pending")}
											</Badge>
										</div>
										<div>
											<Button
												type='button'
												variant='ghost'
												size='sm'
												onClick={() => handleEdit(conn.id)}>
												<Pencil className='w-4 h-4' />
											</Button>
											<Button
												type='button'
												variant='ghost'
												size='sm'
												onClick={() => removeConnection(conn.id)}>
												<Trash color={"#FF6467"} className='w-4 h-4' />
											</Button>
										</div>
									</div>
									{idx < connections.length - 1 && (
										<Separator className='my-1' />
									)}
								</div>
							))}
						</ScrollArea>
					</CardContent>
				</Card>
			)}
			<Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
				<PopoverTrigger asChild>
					<Button
						type='button'
						variant='secondary'
						className='w-full'
						onClick={handleAdd}>
						+ {t("add_database_connection")}
					</Button>
				</PopoverTrigger>
				<PopoverContent className='w-96'>
					{popoverOpen && (
						<ConnectionForm
							initialData={editingConnection}
							onClose={handleClose}
							t={t}
						/>
					)}
				</PopoverContent>
			</Popover>
		</div>
	)
}
