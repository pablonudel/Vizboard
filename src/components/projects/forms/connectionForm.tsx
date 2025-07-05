"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
	ConnectionDraft,
	useProjectDraftStore,
} from "@/store/projects/projectDraftStore"
import { Shield } from "lucide-react"
import { useEffect, useState } from "react"
import { toast } from "sonner"

type Props = {
	initialData?: ConnectionDraft & { isExisting?: boolean }
	onClose: () => void
	t: (key: string, params?: Record<string, string>) => string
}

export default function ConnectionForm({ initialData, onClose, t }: Props) {
	const addConnection = useProjectDraftStore((state) => state.addConnection)
	const updateConnection = useProjectDraftStore(
		(state) => state.updateConnection
	)
	const editingConnectionId = useProjectDraftStore(
		(state) => state.editingConnectionId
	)
	const validateConnection = useProjectDraftStore(
		(state) => state.validateConnection
	)

	const [isSubmitting, setIsSubmitting] = useState(false)
	const [showPasswordChange, setShowPasswordChange] = useState(
		!initialData?.isExisting
	)

	// Get all draft connections
	const allConnections = useProjectDraftStore(
		(state) => state.draft.connections
	)
	// Get the edited connection if it exists
	const liveConnection = editingConnectionId
		? allConnections.find((c) => c.id === editingConnectionId)
		: undefined

	// Determine if we are in edit or create mode
	const isEdit = !!editingConnectionId

	// Local draft for "add" mode (when editingConnectionId is null)
	const [localDraft, setLocalDraft] = useState<ConnectionDraft>({
		id: "temp-" + Math.random().toString(36).slice(2),
		title: "",
		host: "",
		port: 5432,
		database: "",
		user: "",
		password: "",
		status: "pending",
		isExisting: false,
	})

	// Reset local draft every time the form opens in "add" mode
	useEffect(() => {
		if (!editingConnectionId) {
			setLocalDraft({
				id: "temp-" + Math.random().toString(36).slice(2),
				title: "",
				host: "",
				port: 5432,
				database: "",
				user: "",
				password: "",
				status: "pending",
				isExisting: false,
			})
		}
	}, [editingConnectionId])

	// Local edit, global store only on save

	// Local state for editing (both new and existing)
	const [editDraft, setEditDraft] = useState<ConnectionDraft | null>(null)

	// When opening the form, copy the connection to edit (or the local draft if it is new)
	useEffect(() => {
		if (isEdit && liveConnection) {
			setEditDraft({ ...liveConnection })
		} else if (!isEdit) {
			setEditDraft(null) // Do not use in add mode
		}
	}, [isEdit, editingConnectionId, liveConnection])

	// If there is no liveConnection and it is not new, do not render
	if (isEdit && !liveConnection && initialData?.isExisting) return null

	// Handlers controlled for local editing
	const handleChange =
		(field: keyof ConnectionDraft) =>
		(e: React.ChangeEvent<HTMLInputElement>) => {
			if (isEdit) {
				if (!editDraft) return
				let value: string | number = e.target.value
				if (field === "port") value = Number(value)
				setEditDraft((prev) => (prev ? { ...prev, [field]: value } : prev))
			} else {
				let value: string | number = e.target.value
				if (field === "port") value = Number(value)
				setLocalDraft((prev) => ({ ...prev, [field]: value }))
			}
		}

	// Password controlled
	const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		if (isEdit) {
			if (!editDraft) return
			setEditDraft((prev) =>
				prev ? { ...prev, password: e.target.value } : prev
			)
		} else {
			setLocalDraft((prev) => ({ ...prev, password: e.target.value }))
		}
	}

	// Cancel: only close the modal, never touch the global store
	const handleCancel = () => {
		onClose()
	}

	// Submit: only on save does the global store get updated
	const onSubmit = async (e: React.FormEvent) => {
		e.preventDefault()
		if (isEdit) {
			if (!editDraft) return
			setIsSubmitting(true)
			try {
				const isPasswordChange =
					initialData?.isExisting &&
					showPasswordChange &&
					editDraft.password &&
					editDraft.password !== ""
				const connectionData = {
					title: editDraft.title,
					host: editDraft.host,
					port: Number(editDraft.port),
					database: editDraft.database,
					user: editDraft.user,
					password:
						initialData?.isExisting && !showPasswordChange
							? "KEEP_CURRENT_PASSWORD"
							: editDraft.password || "",
					isExisting: initialData?.isExisting || false,
				}
				const connectionId = editingConnectionId
				if (editingConnectionId) {
					if (isPasswordChange) {
						updateConnection(editingConnectionId, {
							...connectionData,
							status: "pending",
							error: undefined,
						})
					} else {
						updateConnection(editingConnectionId, connectionData)
					}
				}
				await validateConnection(connectionId!)
				toast.success(t("connection_updated_successfully"))
				onClose()
			} catch {
				toast.error(t("failed_to_save_connection"))
			} finally {
				setIsSubmitting(false)
			}
		} else {
			// Add mode
			setIsSubmitting(true)
			try {
				const connectionId = addConnection(localDraft)
				await validateConnection(connectionId)
				toast.success(t("connection_added_successfully"))
				onClose()
			} catch {
				toast.error(t("failed_to_add_connection"))
			} finally {
				setIsSubmitting(false)
			}
		}
	}

	// Use editDraft in edit mode, localDraft in add mode
	const formConnection = isEdit ? editDraft : localDraft
	const hasPassword =
		!!formConnection?.password && formConnection.password !== ""

	// Check if all required fields are filled
	const isFormComplete =
		!!formConnection?.title &&
		!!formConnection?.host &&
		!!formConnection?.port &&
		!!formConnection?.database &&
		!!formConnection?.user &&
		(isEdit
			? // In edit mode, password is required if showPasswordChange is true
			  showPasswordChange
				? !!formConnection?.password
				: true
			: !!formConnection?.password)

	return (
		<form onSubmit={onSubmit} className='space-y-4'>
			<Label className='mb-2'>{t("connection_title")}</Label>
			<Input
				value={formConnection?.title || ""}
				onChange={handleChange("title")}
				disabled={isSubmitting}
			/>
			<Label className='mb-2'>{t("host")}</Label>
			<Input
				value={formConnection?.host || ""}
				onChange={handleChange("host")}
				disabled={isSubmitting}
			/>
			<div className='flex gap-2'>
				<div>
					<Label className='mb-2'>{t("port")}</Label>
					<Input
						value={formConnection?.port || 5432}
						onChange={handleChange("port")}
						type='number'
						disabled={isSubmitting}
					/>
				</div>
				<div>
					<Label className='mb-2'>{t("database_name")}</Label>
					<Input
						value={formConnection?.database || ""}
						onChange={handleChange("database")}
						disabled={isSubmitting}
					/>
				</div>
			</div>
			<Label className='mb-2'>{t("user")}</Label>
			<Input
				value={formConnection?.user || ""}
				onChange={handleChange("user")}
				disabled={isSubmitting}
			/>
			{/* Password logic: identical layout to editing existing connections */}
			{isEdit &&
			formConnection?.isExisting &&
			hasPassword &&
			!showPasswordChange ? (
				<div className='flex items-center gap-2 p-3 bg-muted rounded-md flex-col w-full'>
					<div className='flex items-center gap-2'>
						<Shield className='h-4 w-4 text-green-600' />
						<span className='text-sm'>{t("current_password_kept")}</span>
					</div>
					<Button
						type='button'
						variant='outline'
						size='sm'
						onClick={() => {
							setEditDraft((prev) => (prev ? { ...prev, password: "" } : prev))
							setShowPasswordChange(true)
						}}
						disabled={isSubmitting}
						className='w-full'>
						{t("change_password")}
					</Button>
				</div>
			) : (
				<div>
					<Label className='mb-2'>{t("password")}</Label>
					<Input
						value={
							showPasswordChange &&
							formConnection?.password === "KEEP_CURRENT_PASSWORD"
								? ""
								: formConnection?.password || ""
						}
						onChange={handlePasswordChange}
						type='password'
						disabled={isSubmitting}
					/>
					{isEdit &&
						formConnection?.isExisting &&
						hasPassword &&
						showPasswordChange && (
							<Button
								type='button'
								variant='outline'
								size='sm'
								onClick={() => {
									setEditDraft((prev) =>
										prev ? { ...prev, password: "KEEP_CURRENT_PASSWORD" } : prev
									)
									setShowPasswordChange(false)
								}}
								disabled={isSubmitting}
								className='mt-2'>
								{t("keep_current_password")}
							</Button>
						)}
				</div>
			)}
			<div className='flex gap-2 justify-end'>
				<Button
					type='button'
					variant='ghost'
					onClick={handleCancel}
					disabled={isSubmitting}>
					{t("cancel")}
				</Button>
				<Button type='submit' disabled={isSubmitting || !isFormComplete}>
					{isSubmitting
						? t("saving")
						: editingConnectionId
						? t("update")
						: t("add")}
				</Button>
			</div>
		</form>
	)
}
