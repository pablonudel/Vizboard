"use client"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Loading } from "@/components/ui/loading"
import { Button } from "@/components/ui/button"
import { ProjectDropdownMenu } from "@/components/projects/cards/ProjectDropdownMenu"
import {
	Star,
	BarChart2,
	Database,
	Check,
	TriangleAlert,
	History,
} from "lucide-react"
// import { useRouter } from "next/navigation"
// import { useCallback } from "react"
// Props interface for ProjectCard
import type { ProjectListItem } from "@/types/projects"

interface ProjectCardProps {
	project: ProjectListItem
	t: (key: string) => string
	isFavorite: (id: string) => boolean
	isLoadingProjectId: string | null
	openEditDialog: (project: ProjectListItem) => void
	openDeleteDialog: (project: ProjectListItem) => void
	handleProjectRevalidate: (id: string) => void
	handleProjectSchemasRegenerate: (id: string) => void
	handleTogglePublic: (project: ProjectListItem, isPublic: boolean) => void
	setIsLoadingProjectId: (id: string | null) => void
	router: ReturnType<typeof import("next/navigation").useRouter>
}

export function ProjectCard({
	project,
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
}: ProjectCardProps) {
	return (
		<Card
			key={project.id}
			className='relative overflow-hidden transition-all duration-200 border border-transparent hover:shadow-2xl hover:scale-[1.025] group h-[340px] min-h-[340px] max-h-[340px] flex flex-col'>
			{isLoadingProjectId === project.id && (
				<div className='absolute inset-0 z-20 bg-black/40 flex items-center justify-center'>
					<Loading hideText className='w-8 h-8 text-white animate-spin' />
				</div>
			)}
			<CardHeader className='flex flex-col gap-2 pb-2 relative'>
				<div className='flex flex-row items-start justify-between w-full'>
					<div className='flex flex-col gap-1'>
						<div className='flex items-center gap-2'>
							<CardTitle className='truncate text-lg md:text-xl font-bold text-foreground max-w-full cursor-pointer'>
								{project.title}
							</CardTitle>
							<Badge
								variant={project.isPublic ? "default" : "secondary"}
								className='text-xs'>
								{project.isPublic ? "Public" : "Private"}
							</Badge>
							{isFavorite(project.id) && (
								<Star className='h-4 w-4 text-yellow-500 fill-yellow-500' />
							)}
						</div>
					</div>
					<div className='flex items-center gap-2'>
						{/* Last Modified Date Badge - top right */}
						<Badge className='flex items-center gap-1 px-2 py-0.5 text-xs rounded-md font-medium h-6 bg-gray-700 text-white ml-2'>
							<History size={13} strokeWidth={2} />
							<span>{new Date(project.updatedAt).toLocaleDateString()}</span>
						</Badge>
						<ProjectDropdownMenu
							onEdit={() => openEditDialog(project)}
							onRevalidate={() => handleProjectRevalidate(project.id)}
							onRegenerateSchemas={() =>
								handleProjectSchemasRegenerate(project.id)
							}
							onDelete={() => openDeleteDialog(project)}
							isRegeneratingSchemas={isLoadingProjectId === project.id}
							validConnections={project.validConnections || 0}
							project={project}
							onPublicChange={async (isPublic) => {
								await handleTogglePublic(project, isPublic)
							}}
							onRegeneratePublicId={async () => {
								/* Implementa si es necesario */
							}}
						/>
					</div>
				</div>
			</CardHeader>
			<CardContent className='flex-1 flex flex-col justify-between'>
				<div className='space-y-4'>
					<p className='text-sm text-muted-foreground line-clamp-3'>
						{project.description || t("no_description")}
					</p>
					<div className='flex flex-wrap gap-2'>
						{/* Connections Badge */}
						<Badge
							className={`flex items-center gap-1.5 px-2 py-1 text-xs rounded-md font-medium h-7
				${
					project.totalConnections === 0
						? "bg-zinc-400 text-white"
						: (project.validConnections || 0) === project.totalConnections
						? "bg-green-500 text-white"
						: (project.validConnections || 0) === 0
						? "bg-red-500 text-white"
						: "bg-yellow-500 text-white"
				}
			  `}>
							<Database size={15} strokeWidth={2.2} />
							<span>
								{project.totalConnections === 0
									? "0"
									: `${project.validConnections || 0}/${
											project.totalConnections
									  }`}
							</span>
							{t("connections")}
							{project.totalConnections > 0 &&
								(project.validConnections || 0) ===
									project.totalConnections && (
									<Check size={15} strokeWidth={2.2} />
								)}
							{project.totalConnections > 0 &&
								(project.validConnections || 0) < project.totalConnections &&
								(project.validConnections || 0) > 0 && (
									<TriangleAlert size={15} strokeWidth={2.2} />
								)}
							{project.totalConnections > 0 &&
								(project.validConnections || 0) === 0 && (
									<TriangleAlert size={15} strokeWidth={2.2} />
								)}
						</Badge>
						{/* Schemas Badge */}
						<Badge
							className={`flex items-center gap-1.5 px-2 py-1 text-xs rounded-md font-medium h-7
				${
					project.totalSchemas === 0
						? "bg-zinc-400 text-white"
						: project.validSchemas === project.totalSchemas
						? "bg-green-500 text-white"
						: project.validSchemas === 0
						? "bg-red-500 text-white"
						: "bg-yellow-500 text-white"
				}
			  `}>
							<BarChart2 size={15} strokeWidth={2.2} />
							<span>
								{project.totalSchemas === 0
									? "0"
									: `${project.validSchemas || 0}/${project.totalSchemas || 0}`}
							</span>
							{t("schemas")}
							{project.totalSchemas > 0 &&
								project.validSchemas === project.totalSchemas && (
									<Check size={15} strokeWidth={2.2} />
								)}
							{project.totalSchemas > 0 &&
								project.validSchemas < project.totalSchemas &&
								project.validSchemas > 0 && (
									<TriangleAlert size={15} strokeWidth={2.2} />
								)}
							{project.totalSchemas > 0 && project.validSchemas === 0 && (
								<TriangleAlert size={15} strokeWidth={2.2} />
							)}
						</Badge>
						{/* Widgets Badge */}
						<Badge className='flex items-center gap-1.5 px-2 py-1 text-xs rounded-md font-medium h-7 bg-blue-500 text-white'>
							<Star size={15} strokeWidth={2.2} />
							<span>{project.widgetCount || 0}</span>
							{t("widgets")}
						</Badge>
					</div>
				</div>
				<div className='flex items-center justify-between pt-4 border-t'>
					<Button
						variant='outline'
						size='sm'
						className='w-full'
						disabled={isLoadingProjectId === project.id}
						onClick={async () => {
							setIsLoadingProjectId(project.id)
							// Small delay to show loading state
							await new Promise((res) => setTimeout(res, 200))
							router.push(`/projects/${project.id}/dashboard`)
						}}>
						<BarChart2 className='mr-2 h-4 w-4' />
						{t("open_dashboard")}
					</Button>
				</div>
			</CardContent>
		</Card>
	)
}
