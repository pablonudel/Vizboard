"use client"

import { Folder, SearchX } from "lucide-react"
import { ProjectCard } from "@/components/projects/cards/projectCard"

// Define the props interface for ProjectList
import type { ProjectListItem } from "@/types/projects"

interface ProjectListProps {
	projects: ProjectListItem[]
	t: (key: string) => string
	isFavorite: (projectId: string) => boolean
	isLoadingProjectId: string | null
	openEditDialog: (project: ProjectListItem) => void
	openDeleteDialog: (project: ProjectListItem) => void
	handleProjectRevalidate: (projectId: string) => void
	handleProjectSchemasRegenerate: (projectId: string) => void
	handleTogglePublic: (project: ProjectListItem, isPublic: boolean) => void
	setIsLoadingProjectId: (id: string | null) => void
	router: ReturnType<typeof import("next/navigation").useRouter>
	viewMode: "grid" | "list"
}

export function ProjectList({
	projects,
	t,
	isFavorite,
	isLoadingProjectId,
	openEditDialog,
	openDeleteDialog,
	handleProjectRevalidate,
	handleProjectSchemasRegenerate,
	handleTogglePublic,
	setIsLoadingProjectId,
	router,
	viewMode,
	searchQuery,
}: ProjectListProps & { searchQuery?: string }) {
	const trimmedSearch = (searchQuery || "").trim()
	const showNoSearchResults = projects.length === 0 && trimmedSearch.length > 0
	const showNoProjects = projects.length === 0 && trimmedSearch.length === 0
	return (
		<div
			className={
				viewMode === "grid"
					? "grid gap-6 grid-cols-1 lg:grid-cols-2 xl:grid-cols-3"
					: "space-y-4"
			}>
			{showNoProjects ? (
				<div className='col-span-full flex flex-col items-center justify-center p-8 text-center text-muted-foreground'>
					<Folder className='h-12 w-12 mb-4' />
					<h3 className='text-xl font-semibold mb-2'>{t("no_projects_yet")}</h3>
					<p className='mb-4'>{t("start_by_creating_one")}</p>
				</div>
			) : showNoSearchResults ? (
				<div className='col-span-full flex flex-col items-center justify-center p-8 text-center text-muted-foreground'>
					<SearchX className='h-12 w-12 mb-4' />
					<h3 className='text-xl font-semibold mb-2'>
						{t("no_search_results") || "No projects match your search."}
					</h3>
				</div>
			) : (
				projects.map((project) => (
					<ProjectCard
						key={project.id}
						project={project}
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
					/>
				))
			)}
		</div>
	)
}
