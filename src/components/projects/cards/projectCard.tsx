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
	LayoutDashboard,
} from "lucide-react"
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
				<div className='flex items-center justify-between w-full'>
					<div className='flex items-center gap-2'>
						<Badge className='flex items-center text-xs rounded-md font-medium h-6 bg-gray-700 text-white'>
							<History size={13} strokeWidth={2} />
							<span>{new Date(project.updatedAt).toLocaleDateString()}</span>
						</Badge>
						<Badge
							variant={project.isPublic ? "default" : "secondary"}
							className='text-xs h-6 rounded-md font-medium'>
							<span>{project.isPublic ? t("public") : t("private")}</span>
						</Badge>
					</div>
					<ProjectDropdownMenu
						t={t}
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
					/>
				</div>
				<div className='flex flex-row items-center justify-between w-full'>
					<div className='flex flex-col gap-1 min-w-0'>
						<div className='flex items-center gap-2 min-w-0'>
							<div className='flex-1 min-w-0'>
								<CardTitle
									className='truncate text-lg md:text-xl font-bold text-foreground cursor-pointer'
									style={{ maxWidth: "100%" }}>
									{project.title}
								</CardTitle>
							</div>
							{isFavorite(project.id) && (
								<Star className='h-4 w-4 text-yellow-500 fill-yellow-500 flex-shrink-0' />
							)}
						</div>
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
						? "bg-zinc-600 text-white"
						: (project.validConnections || 0) === project.totalConnections
						? "bg-green-600 text-white"
						: (project.validConnections || 0) === 0
						? "bg-red-600 text-white"
						: "bg-yellow-600 text-white"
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
						? "bg-zinc-600 text-white"
						: project.validSchemas === project.totalSchemas
						? "bg-green-600 text-white"
						: project.validSchemas === 0
						? "bg-red-600 text-white"
						: "bg-yellow-600 text-white"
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
						<Badge className='flex items-center gap-1.5 px-2 py-1 text-xs rounded-md font-medium h-7 bg-blue-600 text-white'>
							<Star size={15} strokeWidth={2.2} />
							<span>{project.widgetCount || 0}</span>
							{t("widgets")}
						</Badge>
					</div>
				</div>
				{(() => {
					const hasValidConnection = (project.validConnections || 0) > 0
					const hasValidSchema = (project.validSchemas || 0) > 0
					const canAccessDashboard = hasValidConnection && hasValidSchema

					return (
						<Button
							variant={canAccessDashboard ? "secondary" : "outline"}
							size='sm'
							className={`w-full ${
								!canAccessDashboard ? "opacity-50 cursor-not-allowed" : ""
							}`}
							disabled={
								!canAccessDashboard || isLoadingProjectId === project.id
							}
							onClick={async () => {
								if (canAccessDashboard) {
									setIsLoadingProjectId(project.id)
									await new Promise((res) => setTimeout(res, 200))
									router.push(`/projects/${project.id}/dashboard`)
								}
							}}
							title={
								!canAccessDashboard
									? t("dashboard_requires_valid_connection")
									: t("open_dashboard")
							}>
							<LayoutDashboard className='mr-2 h-4 w-4' />
							{canAccessDashboard ? t("open_dashboard") : t("setup_required")}
						</Button>
					)
				})()}
			</CardContent>
		</Card>
	)
}
