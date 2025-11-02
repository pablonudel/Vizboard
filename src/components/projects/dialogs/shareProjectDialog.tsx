import { Button } from "@/components/ui/button"
import {
	Dialog,
	DialogContent,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { useProjectsStore } from "@/store/projects"
import { Loader2 } from "lucide-react"
import React, { useState } from "react"
import { toast } from "sonner"

type TranslationFunction = (
	key: string,
	params?: Record<string, unknown>
) => string

interface ShareProjectDialogProps {
	open: boolean
	setOpen: (open: boolean) => void
	project: {
		id: string
		isPublic: boolean
		idPublic?: string | null
		title?: string
	}
	loading: boolean
	handleSwitch: (checked: boolean) => void
	publicUrl: string
	t: TranslationFunction
}

export function ShareProjectDialog({
	open,
	setOpen,
	project,
	loading,
	handleSwitch,
	publicUrl,
	t,
}: ShareProjectDialogProps) {
	const updateProject = useProjectsStore((state) => state.updateProject)
	const [regenLoading, setRegenLoading] = useState(false)
	const [localIdPublic, setLocalIdPublic] = useState(project.idPublic || "")

	// Only set localIdPublic when the dialog opens or project.id changes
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
			await navigator.clipboard.writeText(url)
			setCopied(true)
			setTimeout(() => setCopied(false), 1500)
		} catch {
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
				toast.error(t("could_not_copy_link"))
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
			updateProject(project.id, { isPublic: data.isPublic })
		} catch {
			toast.error(t("failed_to_regenerate_public_link"))
		} finally {
			setRegenLoading(false)
		}
	}
	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>
						{t("share", { project: project.title ?? "" })}
					</DialogTitle>
				</DialogHeader>
				<div className='flex items-center justify-between gap-2 py-2'>
					<div className='flex items-center gap-2'>
						<span>{t("public_dashboard")}</span>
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
							{project.isPublic ? t("enabled") : t("disabled")}
						</span>
					</div>
					{project.isPublic && (
						<Button
							size='sm'
							variant='secondary'
							disabled={regenLoading}
							onClick={handleRegenerate}>
							{regenLoading ? (
								<Loader2 className='animate-spin w-4 h-4' />
							) : (
								t("regenerate_link")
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
							{copied ? t("copied") : t("copy_public_link")}
						</Button>
					</div>
				)}
				<DialogFooter>
					<Button variant='outline' onClick={() => setOpen(false)}>
						{t("close")}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	)
}
