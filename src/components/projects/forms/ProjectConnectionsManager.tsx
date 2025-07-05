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
import { useProjectDraftStore } from "@/store/projects/projectDraftStore"
import { Pencil, Trash } from "lucide-react"
import { useState } from "react"
import ConnectionForm from "./connectionForm"

export default function ProjectConnectionsManager() {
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
				<Label className='mb-2'>Database Connections</Label>
			)}
			{connections.length > 0 && (
				<Card className='mb-4'>
					<CardContent>
						<ScrollArea className='h-[120px] pr-2'>
							{connections.map((conn) => (
								<div
									key={conn.id}
									className='flex items-center gap-2 justify-between h-10'>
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
                        ${
													conn.status === "valid"
														? "bg-green-600 text-white"
														: ""
												}
                      `}>
											{conn.status === "valid"
												? "Valid Access"
												: conn.status === "invalid"
												? "Invalid Access"
												: "Pending"}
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
											<Trash className='w-4 h-4 text-red-500' />
										</Button>
									</div>
								</div>
							))}
						</ScrollArea>
					</CardContent>
				</Card>
			)}
			{/* {connections.length > 0 && (
				<ul className='mb-2 space-y-1'>
					{connections.map((conn) => (
						<li
							key={`${conn.id}-${conn.status}`}
							className='flex items-center justify-between py-2 px-3 border rounded'>
							<div className='flex items-center gap-2'>
								<span className='font-medium'>
									{conn.title || conn.database}
								</span>
								<Badge
									variant={
										conn.status === "valid"
											? "default"
											: conn.status === "invalid"
											? "destructive"
											: "secondary"
									}
									className='text-xs'>
									{conn.status === "valid"
										? "Valid"
										: conn.status === "invalid"
										? "Invalid"
										: "Pending"}
								</Badge>
							</div>
							<div className='flex gap-1'>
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
									<Trash className='w-4 h-4 text-red-500' />
								</Button>
							</div>
						</li>
					))}
				</ul>
			)} */}
			<Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
				<PopoverTrigger asChild>
					<Button
						type='button'
						variant='outline'
						className='w-full'
						onClick={handleAdd}>
						+ Add Database Connection
					</Button>
				</PopoverTrigger>
				<PopoverContent className='w-96'>
					{popoverOpen && (
						<ConnectionForm
							initialData={editingConnection}
							onClose={handleClose}
						/>
					)}
				</PopoverContent>
			</Popover>
		</div>
	)
}
