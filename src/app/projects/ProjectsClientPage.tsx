"use client"

import {
	deleteProject,
	getProjectWithConnections,
	regenerateProjectSchemas,
	revalidateProjectConnections,
} from "@/app/actions/project"
import { ProjectForm } from "@/components/projects"
import { DeleteProjectDialog } from "@/components/projects/dialogs/deleteProjectDialog"
import { ProjectList } from "@/components/projects/lists/projectsList"
import { Button } from "@/components/ui/button"
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog"
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Loading } from "@/components/ui/loading"
import { useLanguage } from "@/contexts/language-context"
import { useProjectsWithStore } from "@/hooks/projects"
import type { ProjectWithConnections } from "@/lib/projects/types"
import type { ProjectListItem } from "@/types/projects"
import type { ProjectEditData } from "@/types/projects/consolidated"
import {
	ArrowUpDown,
	Calendar,
	FileText,
	Grid,
	List,
	Plus,
	Search,
} from "lucide-react"
import { useRouter } from "next/navigation"
import { useMemo, useState } from "react"
import { toast } from "sonner"

type ProjectStats = {
	totalSchemas?: number
	validSchemas?: number
	hasIntrospectedSchemas?: boolean
	lastSchemaIntrospectionAt?: string | Date
	widgetCount?: number
	idPublic?: string | null
}

export default function ProjectsPage({ userId }: { userId: string }) {
	const { t } = useLanguage()

	// Projects data and mutations
	const {
		projects: userProjects,
		isLoading,
		mutate,
		updateProject,
	} = useProjectsWithStore(userId || "")

	// Local states
	const [searchQuery, setSearchQuery] = useState("")
	const [sortBy, setSortBy] = useState<"name" | "date">("date")
	const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
	const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
	const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
	const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
	const [deletingProject, setDeletingProject] =
		useState<ProjectListItem | null>(null)
	const [isLoadingProjectId, setIsLoadingProjectId] = useState<string | null>(
		null
	)
	const [editingProject, setEditingProject] = useState<
		ProjectListItem | ProjectEditData | ProjectWithConnections | null
	>(null)

	// Normalize store projects into ProjectListItem[] shape to satisfy ProjectList component
	const normalizedProjects = useMemo(() => {
		if (!userProjects) return [] as ProjectListItem[]
		return userProjects.map((p) => {
			const stats = p as unknown as ProjectStats
			// Boundary-cast: `p` is a ProjectListItem from the store which may
			// include additional runtime fields. We cast to `unknown` first to
			// signal this is an intentional boundary where structural types
			// diverge, then to `Record<string, unknown>` for local narrowing.
			const rec = p as unknown as Record<string, unknown>
			const databases = Array.isArray(rec.databases) ? rec.databases : []
			const totalFromDatabases = Array.isArray(databases) ? databases.length : 0
			const userIdStr = typeof rec.userId === "string" ? rec.userId : ""
			const item: ProjectListItem = {
				// preserve idPublic from store/API so dialogs and menus can show the link
				idPublic: stats.idPublic ?? null,
				userId: userIdStr,
				id: p.id,
				title: p.title,
				description: p.description ?? null,
				isPublic: !!p.isPublic,
				createdAt: new Date(p.createdAt),
				updatedAt: new Date(p.updatedAt),
				// `databases` is the string[] added by the fetch mapper; `dbconnections` is not required here
				dbconnections: [],
				// Prefer explicit databases length when present
				totalConnections:
					typeof p.totalConnections === "number"
						? p.totalConnections
						: totalFromDatabases,
				validConnections:
					typeof p.validConnections === "number" ? p.validConnections : 0,
				hasValidatedConnections:
					typeof p.hasValidatedConnections === "boolean"
						? p.hasValidatedConnections
						: false,
				lastValidationDate: undefined,
				isValidating: false,
				validationInProgress: false,
				// New fields required by consolidated ProjectListItem — map from store when available
				databases: Array.isArray(databases) ? (databases as string[]) : [],
				totalSchemas:
					typeof stats.totalSchemas === "number" ? stats.totalSchemas : 0,
				validSchemas:
					typeof stats.validSchemas === "number" ? stats.validSchemas : 0,
				hasIntrospectedSchemas:
					typeof stats.hasIntrospectedSchemas === "boolean"
						? stats.hasIntrospectedSchemas
						: false,
				lastSchemaIntrospectionAt: stats.lastSchemaIntrospectionAt
					? new Date(String(stats.lastSchemaIntrospectionAt))
					: undefined,
				widgetCount:
					typeof stats.widgetCount === "number" ? stats.widgetCount : 0,
				isIntrospecting: false,
			}
			return item
		})
	}, [userProjects])

	// Filtered and sorted projects based on search and sort criteria
	const filteredProjects = useMemo(() => {
		if (!normalizedProjects) return [] as ProjectListItem[]
		const filtered = normalizedProjects
			.filter(
				(project) =>
					project.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
					(project.description || "")
						.toLowerCase()
						.includes(searchQuery.toLowerCase())
			)
			.sort((a, b) => {
				switch (sortBy) {
					case "name":
						return a.title.localeCompare(b.title)
					case "date":
						return (
							new Date((b.updatedAt as Date) || 0).getTime() -
							new Date((a.updatedAt as Date) || 0).getTime()
						)
					default:
						return 0
				}
			})
		return filtered
	}, [normalizedProjects, searchQuery, sortBy])

	// Dialog handlers
	const router = useRouter()
	const isFavorite = () => false

	// Type guard for ProjectEditData (used to provide correct initialData shape to ProjectForm)
	const isProjectEditData = (x: unknown): x is ProjectEditData => {
		if (!x || typeof x !== "object") return false
		const rec = x as Record<string, unknown>
		if (!Array.isArray(rec.databases)) return false
		if (rec.databases.length === 0) return true
		const first = rec.databases[0]
		return (
			typeof first === "object" &&
			first !== null &&
			"host" in (first as Record<string, unknown>)
		)
	}

	const openCreateDialog = () => setIsCreateDialogOpen(true)
	const closeCreateDialog = () => setIsCreateDialogOpen(false)
	const openEditDialog = async (project: ProjectListItem) => {
		setIsEditDialogOpen(true)
		// Load the full project data with connections
		const result = await getProjectWithConnections(project.id, userId || "")
		if (result.success && result.data) {
			// Map result.data to strict ProjectEditData shape (normalize types)
			const mappedEditData: ProjectEditData = {
				id: result.data.id,
				title: result.data.title,
				description: result.data.description ?? null,
				isPublic: !!result.data.isPublic,
				databases: (result.data.databases || []).map((db: unknown) => {
					const dbRec = db as Record<string, unknown>
					const statusRaw = String(dbRec.status ?? "pending")
					return {
						id: String(dbRec.id ?? ""),
						title: String(dbRec.title ?? ""),
						host: String(dbRec.host ?? ""),
						port: Number(dbRec.port ?? 0),
						database: String(dbRec.database ?? ""),
						user: String(dbRec.user ?? ""),
						password: String(dbRec.password ?? ""),
						isExisting: !!dbRec.isExisting,
						status:
							statusRaw === "valid"
								? "valid"
								: statusRaw === "invalid"
								? "invalid"
								: "pending",
					}
				}),
			}
			setEditingProject(mappedEditData)
		} else {
			toast.error(t("unable_to_load_project_details"))
			setEditingProject(null)
		}
	}
	const closeEditDialog = () => {
		setIsEditDialogOpen(false)
		setEditingProject(null)
	}
	const openDeleteDialog = (project: ProjectListItem) => {
		setDeletingProject(project)
		setIsDeleteDialogOpen(true)
	}
	const closeDeleteDialog = () => {
		setDeletingProject(null)
		setIsDeleteDialogOpen(false)
	}

	// Loading state
	if (isLoading || !userId) {
		return (
			<div className='flex min-h-screen items-center justify-center'>
				<Loading />
			</div>
		)
	}

	// Handlers for project actions
	const handleProjectDelete = async (projectId: string) => {
		try {
			const result = await deleteProject(projectId, userId)
			if (result.success) {
				toast.success(t("project_deleted_successfully"))
				mutate()
			} else {
				toast.error(t("failed_to_delete_project"))
			}
		} catch {
			toast.error(t("failed_to_delete_project"))
		}
	}

	const handleProjectRevalidate = async (projectId: string) => {
		setIsLoadingProjectId(projectId)
		try {
			const result = await revalidateProjectConnections(projectId, userId || "")
			if (result.success && "results" in result && result.results) {
				const successful = result.results.filter(
					(r) => r.status === "success"
				).length
				const total = result.results.length
				toast.success(
					t("revalidation_completed", {
						successful: String(successful),
						total: String(total),
					})
				)
				mutate()
			} else {
				toast.error(t("revalidation_failed"))
			}
		} catch {
			toast.error(t("revalidation_failed"))
		} finally {
			setIsLoadingProjectId(null)
		}
	}

	const handleProjectSchemasRegenerate = async (projectId: string) => {
		setIsLoadingProjectId(projectId)
		try {
			const result = await regenerateProjectSchemas(projectId, userId || "")
			if (result.success && result.data) {
				toast.success(
					t("schema_regeneration_completed", {
						successful: String(result.data.successfulRegeneration),
						total: String(result.data.totalConnections),
					})
				)
				mutate()
			} else {
				toast.error(t("schema_regeneration_failed"))
			}
		} catch {
			toast.error(t("schema_regeneration_failed"))
		} finally {
			setIsLoadingProjectId(null)
		}
	}

	// Toggle public/private state
	const handleTogglePublic = async (
		project: ProjectListItem,
		newIsPublic: boolean
	) => {
		setIsLoadingProjectId(project.id)
		try {
			const res = await fetch(`/api/projects/${project.id}/public`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ public: newIsPublic }),
			})
			if (!res.ok) throw new Error("Failed to update public state")
			const data = await res.json()
			// Update both isPublic and idPublic so the UI (dialogs) reflect the new public link
			updateProject(project.id, {
				isPublic: data.isPublic,
				idPublic: data.idPublic ?? null,
			})
			toast.success(
				newIsPublic
					? t("project_is_now_public", { project: String(project.title) })
					: t("project_is_now_private", { project: String(project.title) })
			)
			mutate()
		} catch {
			toast.error(t("failed_to_update_project"))
		} finally {
			setIsLoadingProjectId(null)
		}
	}

	return (
		<div className='pt-28 md:pt-32 pb-16 px-4 md:px-8'>
			<h2 className='text-2xl md:text-3xl font-bold tracking-tight mb-8 md:mb-10'>
				{t("projects")}
			</h2>
			<div className='flex gap-2 justify-between items-center mb-6 flex-col md:flex-row'>
				<div className='flex gap-2 md:items-center w-full md:w-auto'>
					<div className='relative flex-1 md:min-w-66'>
						<Search className='absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4' />
						<Input
							placeholder={t("search_projects")}
							value={searchQuery}
							onChange={(e) => {
								setSearchQuery(e.target.value)
							}}
							className='pl-10'
						/>
					</div>
					<div className='flex flex-wrap items-center gap-2'>
						<DropdownMenu>
							<DropdownMenuTrigger asChild>
								<Button variant='outline'>
									<ArrowUpDown className='mr-2 h-4 w-4' />
									{t("sort_by")}
								</Button>
							</DropdownMenuTrigger>
							<DropdownMenuContent align='end'>
								<DropdownMenuItem
									onClick={() => {
										setSortBy("name")
										toast.info(t("sort_by_name_toast"))
									}}>
									<FileText className='mr-2 h-4 w-4' />
									{t("sort_by_name")}
								</DropdownMenuItem>
								<DropdownMenuItem
									onClick={() => {
										setSortBy("date")
										toast.info(t("sort_by_date_toast"))
									}}>
									<Calendar className='mr-2 h-4 w-4' />
									{t("sort_by_date")}
								</DropdownMenuItem>
							</DropdownMenuContent>
						</DropdownMenu>
						<Button
							variant={viewMode === "grid" ? "default" : "outline"}
							size='icon'
							onClick={() => setViewMode("grid")}
							aria-label={t("switch_to_grid_view")}
							aria-pressed={viewMode === "grid"}
							className='hidden lg:inline-flex'>
							<Grid className='h-4 w-4' aria-hidden='true' />
						</Button>
						<Button
							variant={viewMode === "list" ? "default" : "outline"}
							size='icon'
							onClick={() => setViewMode("list")}
							aria-label={t("switch_to_list_view")}
							aria-pressed={viewMode === "list"}
							className='hidden lg:inline-flex'>
							<List className='h-4 w-4' aria-hidden='true' />
						</Button>
					</div>
				</div>
				<Button className='w-full md:w-auto' onClick={openCreateDialog}>
					<Plus className='mr-2 h-4 w-4' /> {t("create_new_project")}
				</Button>
			</div>
			{/* Cards Grid */}
			<ProjectList
				projects={filteredProjects}
				t={t}
				isFavorite={isFavorite}
				isLoadingProjectId={isLoadingProjectId}
				openEditDialog={openEditDialog}
				openDeleteDialog={openDeleteDialog}
				handleProjectRevalidate={handleProjectRevalidate}
				handleProjectSchemasRegenerate={handleProjectSchemasRegenerate}
				handleTogglePublic={handleTogglePublic}
				setIsLoadingProjectId={setIsLoadingProjectId}
				router={router}
				viewMode={viewMode}
				searchQuery={searchQuery}
			/>
			{/* Create Project Dialog */}
			<Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
				<DialogContent className='sm:max-w-[500px]'>
					<DialogHeader>
						<DialogTitle>{t("create_new_project")}</DialogTitle>
					</DialogHeader>
					<ProjectForm onSuccess={closeCreateDialog} t={t} />
				</DialogContent>
			</Dialog>
			{/* Edit Project Dialog */}
			<Dialog
				open={isEditDialogOpen}
				onOpenChange={(open) => {
					setIsEditDialogOpen(open)
					if (!open) setEditingProject(null)
				}}>
				{isEditDialogOpen && (
					<DialogContent className='sm:max-w-[500px]'>
						<DialogHeader>
							<DialogTitle>{t("edit_project")}</DialogTitle>
						</DialogHeader>
						{!editingProject ? (
							<div className='flex justify-center items-center min-h-[200px]'>
								<Loading />
							</div>
						) : (
							<ProjectForm
								onSuccess={closeEditDialog}
								initialData={
									isProjectEditData(editingProject) ? editingProject : undefined
								}
								mode='edit'
								t={t}
							/>
						)}
					</DialogContent>
				)}
			</Dialog>
			{/* Delete Project Dialog */}
			<DeleteProjectDialog
				isOpen={isDeleteDialogOpen}
				onClose={closeDeleteDialog}
				onConfirm={async () => {
					if (deletingProject) {
						await handleProjectDelete(deletingProject.id)
						closeDeleteDialog()
					}
				}}
				projectTitle={deletingProject?.title || ""}
				isDeleting={isLoadingProjectId === deletingProject?.id}
				t={t}
			/>
		</div>
	)
}
