import React, { useState } from "react"
import { useProjectsStore } from "@/store/projects"
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogFooter,
} from "@/components/ui/dialog"
import { Switch } from "@/components/ui/switch"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Loader2 } from "lucide-react"

interface ShareProjectDialogProps {
	open: boolean
	setOpen: (open: boolean) => void
	project: { id: string; isPublic: boolean; idPublic?: string | null }
	loading: boolean
	handleSwitch: (checked: boolean) => void
	handleCopy: () => void
	copySuccess: boolean
	publicUrl: string
}

export function ShareProjectDialog({
	open,
	setOpen,
	project,
	loading,
	handleSwitch,
	publicUrl,
}: ShareProjectDialogProps) {
	const updateProject = useProjectsStore((state) => state.updateProject)
	const [regenLoading, setRegenLoading] = useState(false)
	const [localIdPublic, setLocalIdPublic] = useState(project.idPublic || "")

	// Solo sincronizar localIdPublic en el primer render (si el dialog se abre con un proyecto diferente)
	React.useEffect(() => {
		setLocalIdPublic(project.idPublic || "")
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [project.id])

	const [copied, setCopied] = useState(false)
	const handleCopyLink = async () => {
		const url = localIdPublic
			? `${window.location.origin}/public/${localIdPublic}`
			: publicUrl
		try {
			// Intenta copiar usando Clipboard API
			await navigator.clipboard.writeText(url)
			setCopied(true)
			setTimeout(() => setCopied(false), 1500)
		} catch {
			// Fallback: intenta seleccionar y copiar manualmente
			try {
				const tempInput = document.createElement("input")
				tempInput.value = url
				document.body.appendChild(tempInput)
				tempInput.select()
				document.execCommand("copy")
				document.body.removeChild(tempInput)
				setCopied(true)
				setTimeout(() => setCopied(false), 1500)
			} catch {
				alert(
					"Could not copy link. Please make sure the window is focused and try again."
				)
			}
		}
	}

	const handleRegenerate = async () => {
		setRegenLoading(true)
		try {
			const res = await fetch(`/api/projects/${project.id}/public`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ public: true }),
			})
			if (!res.ok) throw new Error("Failed to regenerate public link")
			const data = await res.json()
			setLocalIdPublic(data.idPublic || "")
			// Actualizar el store global para que la lista de proyectos refleje el nuevo idPublic
			updateProject(project.id, { idPublic: data.idPublic })
		} catch {
			// feedback de error opcional
		} finally {
			setRegenLoading(false)
		}
	}
	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>Share Project Dashboard</DialogTitle>
				</DialogHeader>
				<div className='flex items-center justify-between gap-2 py-2'>
					<div className='flex items-center gap-2'>
						<span>Public Dashboard</span>
						<Switch
							checked={project.isPublic}
							onCheckedChange={(checked) => {
								if (!loading) handleSwitch(checked)
							}}
							className={loading ? "cursor-default" : ""}
						/>
						{loading && (
							<Loader2 className='animate-spin w-4 h-4 text-muted-foreground' />
						)}
						<span className='text-xs text-muted-foreground'>
							{project.isPublic ? "Enabled" : "Disabled"}
						</span>
					</div>
					{project.isPublic && (
						<Button
							size='sm'
							variant='outline'
							disabled={regenLoading}
							onClick={handleRegenerate}>
							{regenLoading ? (
								<Loader2 className='animate-spin w-4 h-4' />
							) : (
								"Regenerate Link"
							)}
						</Button>
					)}
				</div>
				{project.isPublic && (
					<div className='flex flex-col gap-2 mt-2'>
						<div className='flex items-center gap-2'>
							<Input
								type='text'
								readOnly
								value={
									localIdPublic
										? `${window.location.origin}/public/${localIdPublic}`
										: publicUrl
								}
							/>
						</div>
						<Button size='sm' onClick={handleCopyLink}>
							{copied ? "Copied!" : "Copy Public Link"}
						</Button>
					</div>
				)}
				<DialogFooter>
					<Button variant='outline' onClick={() => setOpen(false)}>
						Close
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	)
}
