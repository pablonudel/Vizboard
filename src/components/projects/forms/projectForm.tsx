"use client"

import {
	createProjectWithConnections,
	updateProject,
} from "@/app/actions/project"
import { Button } from "@/components/ui/button"
import { useProjectDraftStore } from "@/store/projects/projectDraftStore"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"
import ProjectConnectionsManager from "./ProjectConnectionsManager"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { mutate } from "swr"

interface ProjectFormProps {
	onSuccess?: () => void
	initialData?: {
		id?: string
		title: string
		description?: string | null
		isPublic?: boolean
		databases?: Array<{
			id?: string
			title: string
			host: string
			port: number
			database: string
			user: string
			password: string
		}>
	}
	mode?: "create" | "edit"
	t: (key: string, params?: Record<string, string>) => string
}

export function ProjectForm({
	onSuccess,
	initialData,
	mode = "create",
	t,
}: ProjectFormProps) {
	const { data: session } = useSession()
	const router = useRouter()

	const draft = useProjectDraftStore((state) => state.draft)
	const setDraft = useProjectDraftStore((state) => state.setDraft)
	const loadProject = useProjectDraftStore((state) => state.loadProject)
	const clearDraft = useProjectDraftStore((state) => state.clearDraft)
	// Tipado robusto para el backup de conexiones originales
	const setOriginalConnections = (connections: typeof draft.connections) => {
		const originals: Record<string, (typeof draft.connections)[number]> = {}
		connections.forEach((c) => {
			if (c.isExisting && c.id) {
				originals[c.id] = { ...c }
			}
		})
		return originals
	}

	const [isSubmitting, setIsSubmitting] = useState(false)
	const didInit = useRef(false)

	useEffect(() => {
		if (!didInit.current) {
			if (mode === "edit" && initialData) {
				loadProject({
					title: initialData.title,
					description: initialData.description,
					isPublic: initialData.isPublic,
					connections: initialData.databases?.map((db) => ({
						...db,
						isExisting: true,
					})),
				})
			} else if (mode === "create") {
				clearDraft()
			}
			didInit.current = true
		}
	}, [mode, initialData, loadProject, clearDraft])

	const onSubmit = async () => {
		if (!session?.user?.id || !draft.title.trim()) {
			toast.error(t("missing_required_data"))
			return
		}
		setIsSubmitting(true)
		try {
			let result
			if (mode === "edit" && initialData?.id) {
				result = await updateProject({
					id: initialData.id,
					title: draft.title,
					description: draft.description,
					isPublic: draft.isPublic,
					connections: draft.connections.map((conn) => ({
						id: conn.id,
						title: conn.title,
						host: conn.host,
						port: conn.port,
						database: conn.database,
						user: conn.user,
						password: conn.password,
						isExisting: conn.isExisting,
					})),
				})
			} else {
				result = await createProjectWithConnections({
					title: draft.title,
					description: draft.description,
					isPublic: draft.isPublic ?? false,
					userId: session.user.id,
					connections: draft.connections,
				})
			}
			if (result.success) {
				// Update backup originalConnections ONLY here after successful submit
				useProjectDraftStore.setState((state) => ({
					originalConnections: setOriginalConnections(state.draft.connections),
				}))
				clearDraft()
				toast.success(
					t("created_edited_successfully", {
						action: mode === "edit" ? "updated" : "created",
					})
				)
				// Refresca el dashboard del proyecto si es edición
				if (mode === "edit" && initialData?.id) {
					mutate(`/api/projects/${initialData.id}/dashboard`)
				}
				// Refresca la lista de proyectos para el usuario
				mutate(`/api/userprojects?userId=${session.user.id}`)
				if (onSuccess) onSuccess()
				router.push("/projects")
			} else {
				const errorMsg =
					typeof result.error === "string"
						? result.error
						: result.error?.message || `Failed to ${mode} project`
				toast.error(errorMsg)
			}
		} catch {
			toast.error(t("an_unexpected_error_occurred"))
		} finally {
			setIsSubmitting(false)
		}
	}

	return (
		<div className='space-y-6'>
			<input
				type='text'
				placeholder={t("project_title_required")}
				className='w-full text-2xl border-b-3 p-1 border-dotted focus:outline-none'
				value={draft.title}
				onChange={(e) => setDraft({ title: e.target.value })}
			/>
			<div>
				<Label className='pb-2'>{t("description")}</Label>
				<Textarea
					placeholder={t("describe_your_project")}
					className='w-full p-2 border rounded-md'
					value={draft.description || ""}
					onChange={(e) => setDraft({ description: e.target.value })}
				/>
			</div>
			<ProjectConnectionsManager t={t} />
			<Button
				onClick={onSubmit}
				className='w-full'
				disabled={isSubmitting || !draft.title.trim()}>
				{isSubmitting
					? mode === "edit"
						? t("updating_project")
						: t("creating_project")
					: mode === "edit"
					? t("update_project")
					: t("create_project")}
			</Button>
		</div>
	)
}
