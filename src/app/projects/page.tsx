"use client"

import {
	deleteProject,
	regenerateProjectSchemas,
	revalidateProjectConnections,
	getProjectWithConnections,
} from "@/app/actions/project"
import { ProjectForm } from "@/components/projects"
import { useProjectsWithStore } from "@/hooks/projects"
import type { ProjectListItem } from "@/types/projects"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect, useState, useMemo } from "react"
import { toast } from "sonner"
import { Loading } from "@/components/ui/loading"
import { Button } from "@/components/ui/button"
import { DeleteProjectDialog } from "@/components/projects/dialogs/deleteProjectDialog"
import { ProjectList } from "@/components/projects/lists/projectsList"
import {
	Search,
	ArrowUpDown,
	FileText,
	Calendar,
	Grid,
	List,
} from "lucide-react"
import { Input } from "@/components/ui/input"
import { useLanguage } from "@/contexts/language-context"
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
import { Plus, Star } from "lucide-react"
import { NavBar } from "@/components/navbar"

export default function ProjectsPage() {
	// All hooks at the very top, always called
	const { data: session, status } = useSession()
	const router = useRouter()
	const { t } = useLanguage()
	// Cambiar useProjects por useProjectsWithStore
	const {
		projects: userProjects,
		isLoading,
		mutate,
		updateProject,
	} = useProjectsWithStore(session?.user?.id || "")
	const [searchQuery, setSearchQuery] = useState("")
	const [sortBy, setSortBy] = useState<"name" | "date" | "favorites">("date")
	const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
	const [favorites, setFavorites] = useState<Set<string>>(new Set())
	const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
	const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
	const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
	const [deletingProject, setDeletingProject] =
		useState<ProjectListItem | null>(null)
	const [isLoadingProjectId, setIsLoadingProjectId] = useState<string | null>(
		null
	)
	const [editingProject, setEditingProject] = useState<ProjectListItem | null>(
		null
	)
	useEffect(() => {
		const savedFavorites = localStorage.getItem("project-favorites")
		if (savedFavorites) {
			try {
				const parsed = JSON.parse(savedFavorites)
				setFavorites(new Set(parsed))
			} catch (error) {
				console.error("Failed to parse favorites:", error)
			}
		}
	}, [])
	useEffect(() => {
		localStorage.setItem(
			"project-favorites",
			JSON.stringify(Array.from(favorites))
		)
	}, [favorites])
	useEffect(() => {
		if (status === "unauthenticated") {
			router.push("/login")
		}
	}, [status, router])

	const filteredProjects = useMemo(() => {
		if (!userProjects) return []
		const filtered = userProjects
			.filter(
				(project) =>
					project.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
					project.description?.toLowerCase().includes(searchQuery.toLowerCase())
			)
			.sort((a, b) => {
				switch (sortBy) {
					case "name":
						return a.title.localeCompare(b.title)
					case "date":
						return (
							new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
						)
					case "favorites":
						// if favorites is a Set, check if project.id is in favorites
						return (
							new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
						)
					default:
						return 0
				}
			})
		return filtered
	}, [userProjects, searchQuery, sortBy])
	const openCreateDialog = () => setIsCreateDialogOpen(true)
	const closeCreateDialog = () => setIsCreateDialogOpen(false)
	const openEditDialog = async (project: ProjectListItem) => {
		setIsEditDialogOpen(true)
		// Load the full project data with connections
		const result = await getProjectWithConnections(
			project.id,
			session?.user?.id || ""
		)
		if (result.success && result.data) {
			setEditingProject(result.data) // Usar los datos completos
		} else {
			toast.error("Impossible de charger les détails du projet")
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
	// All hooks above, now do conditional returns
	if (status === "loading" || isLoading) {
		return (
			<div className='flex min-h-screen items-center justify-center'>
				<Loading />
			</div>
		)
	}
	if (!session?.user?.id) {
		return <div>{t("not_authenticated")}</div>
	}

	const handleProjectDelete = async (projectId: string) => {
		if (!session?.user?.id) {
			toast.error("User not authenticated")
			return
		}
		try {
			const result = await deleteProject(projectId, session.user.id)
			if (result.success) {
				toast.success(result.message || "Project deleted successfully")
				mutate()
			} else {
				toast.error(result.error || "Failed to delete project")
			}
		} catch {
			toast.error("Failed to delete project")
		}
	}

	const handleProjectRevalidate = async (projectId: string) => {
		setIsLoadingProjectId(projectId)
		try {
			const result = await revalidateProjectConnections(
				projectId,
				session?.user?.id || ""
			)
			if (result.success && "results" in result && result.results) {
				const successful = result.results.filter(
					(r) => r.status === "success"
				).length
				const total = result.results.length
				toast.success(
					`Revalidation completed: ${successful}/${total} connections validated`
				)
				mutate()
			} else {
				toast.error(result.error || "Revalidation failed")
			}
		} catch {
			toast.error("Failed to revalidate project connections")
		} finally {
			setIsLoadingProjectId(null)
		}
	}

	const handleProjectSchemasRegenerate = async (projectId: string) => {
		setIsLoadingProjectId(projectId)
		try {
			const result = await regenerateProjectSchemas(
				projectId,
				session?.user?.id || ""
			)
			if (result.success && result.data) {
				toast.success(
					`Schema regeneration completed: ${result.data.successfulRegeneration}/${result.data.totalConnections} schemas regenerated`
				)
				mutate()
			} else {
				toast.error(result.error || "Schema regeneration failed")
			}
		} catch {
			toast.error("Failed to regenerate schemas")
		} finally {
			setIsLoadingProjectId(null)
		}
	}

	// New function to handle toggling public state
	const handleTogglePublic = async (
		project: ProjectListItem,
		newIsPublic: boolean
	) => {
		if (!session?.user?.id) {
			toast.error("User not authenticated")
			return
		}
		setIsLoadingProjectId(project.id)
		try {
			const res = await fetch(`/api/projects/${project.id}/public`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ public: newIsPublic }),
			})
			if (!res.ok) throw new Error("Failed to update public state")
			const data = await res.json()
			updateProject(project.id, {
				isPublic: data.isPublic,
				idPublic: data.idPublic,
			})
			toast.success(
				newIsPublic
					? t("Le projet est maintenant public !")
					: t("Le projet est maintenant privé !")
			)
			mutate()
		} catch {
			toast.error("Failed to update project")
		} finally {
			setIsLoadingProjectId(null)
		}
	}

	// Helper function for favorites (lost in cleanup)
	const isFavorite = (projectId: string) => favorites.has(projectId)

	return (
		<>
			<NavBar user={session?.user} />
			{/* Search & Actions */}
			<div className='pt-24 md:pt-28 pb-16 px-4 md:px-8'>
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
									if (e.target.value.length > 2) {
										toast.info(t("searching"))
									}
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
											toast.info("Trié par nom (A-Z)")
										}}>
										<FileText className='mr-2 h-4 w-4' />
										{t("sort_by_name")}
									</DropdownMenuItem>
									<DropdownMenuItem
										onClick={() => {
											setSortBy("date")
											toast.info("Trié par date (plus récent)")
										}}>
										<Calendar className='mr-2 h-4 w-4' />
										{t("sort_by_date")}
									</DropdownMenuItem>
									<DropdownMenuItem
										onClick={() => {
											setSortBy("favorites")
										}}>
										<Star className='mr-2 h-4 w-4' />
										{t("sort_by_favorite")}
									</DropdownMenuItem>
								</DropdownMenuContent>
							</DropdownMenu>
							<Button
								variant={viewMode === "grid" ? "default" : "outline"}
								size='icon'
								onClick={() => setViewMode("grid")}
								className='hidden lg:inline-flex'>
								<Grid className='h-4 w-4' />
							</Button>
							<Button
								variant={viewMode === "list" ? "default" : "outline"}
								size='icon'
								onClick={() => setViewMode("list")}
								className='hidden lg:inline-flex'>
								<List className='h-4 w-4' />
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
				/>
				{/* Create Project Dialog */}
				<Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
					<DialogContent className='sm:max-w-[500px]'>
						<DialogHeader>
							<DialogTitle>{t("create_new_project")}</DialogTitle>
						</DialogHeader>
						<ProjectForm onSuccess={closeCreateDialog} />
					</DialogContent>
				</Dialog>
				{/* Edit Project Dialog */}
				<Dialog
					open={isEditDialogOpen}
					onOpenChange={(open) => {
						setIsEditDialogOpen(open)
						if (!open) setEditingProject(null)
					}}>
					<DialogContent className='sm:max-w-[500px]'>
						<DialogHeader>
							<DialogTitle>{t("edit_project")}</DialogTitle>
						</DialogHeader>
						{editingProject && (
							<ProjectForm
								onSuccess={closeEditDialog}
								initialData={editingProject}
								mode='edit'
							/>
						)}
					</DialogContent>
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
				/>
			</div>
		</>
	)
}
