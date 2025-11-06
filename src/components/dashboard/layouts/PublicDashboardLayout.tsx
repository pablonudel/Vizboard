"use client"

import { ChartWidget } from "@/components/dashboard/widgets/charts/chartWidget"
import DatatableWidget from "@/components/dashboard/widgets/datatable/datatableWidget"
import IntegratedDatatableWidget from "@/components/dashboard/widgets/integratedDatatable/integratedDatatableWidget"
import SectionTitle from "@/components/dashboard/widgets/textblocks/sectionTitle"
import TextBlock from "@/components/dashboard/widgets/textblocks/textBlock"
import { useProjectData } from "@/components/providers/ProjectDataProvider"
import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from "@/components/ui/accordion"
import { Loading } from "@/components/ui/loading"
import { useLanguage } from "@/contexts/language-context"
import { Grid2x2Plus } from "lucide-react"

import { normalizeIntegratedConfig } from "@/components/dashboard/widgets/integratedDatatable/normalizeIntegratedConfig"
import { NavBar } from "@/components/navbar"
import type { Widget as AppWidget } from "@/types/dashboard/shared"
import type { User } from "@prisma/client"

// Narrow a loose widget shape (from DB/prisma) into the AppWidget runtime shape
function narrowToAppWidget(w: unknown): AppWidget | undefined {
	if (!w || typeof w !== "object") return undefined
	const rw = w as Record<string, unknown>
	if (!rw.id || typeof rw.type !== "string") return undefined
	const configsVal =
		rw.configs && typeof rw.configs === "object"
			? (rw.configs as AppWidget["configs"])
			: ({} as AppWidget["configs"])
	return {
		id: String(rw.id),
		projectId: String(rw.projectId ?? ""),
		title: typeof rw.title === "string" ? rw.title : "",
		description: typeof rw.description === "string" ? rw.description : null,
		type: String(rw.type),
		subtype: typeof rw.subtype === "string" ? rw.subtype : null,
		configs: configsVal,
		createdAt: rw.createdAt ? new Date(String(rw.createdAt)) : new Date(),
		updatedAt: rw.updatedAt ? new Date(String(rw.updatedAt)) : new Date(),
	}
}

export default function PublicDashboardLayout({ user }: { user: User | null }) {
	const { t } = useLanguage()
	const projectData = useProjectData()
	if (!projectData) return <Loading text='Loading project data...' />

	const widgets: AppWidget[] = projectData.widgets || []
	const orderedWidgetIds: string[] =
		projectData.orderedWidgetIds && projectData.orderedWidgetIds.length > 0
			? projectData.orderedWidgetIds
			: widgets.map((w) => w.id)
	const widgetMap: Record<string, AppWidget> = Object.fromEntries(
		widgets.map((w) => [w.id, w])
	)
	const orderedWidgets: AppWidget[] = orderedWidgetIds
		.map((id) => widgetMap[id])
		.filter(Boolean)

	const showNoWidgets = orderedWidgets.length === 0

	return (
		<>
			<NavBar user={user} />
			<div className='pt-20 pb-16'>
				<div className='pt-4'>
					{showNoWidgets ? (
						<div className='min-h-[calc(100vh-6rem)] flex flex-col items-center justify-center p-8 text-center text-muted-foreground'>
							<Grid2x2Plus className='h-12 w-12 mb-4' />
							<h3 className='text-xl font-semibold mb-2'>
								{t("new_vizboard_coming_soon")}
							</h3>
						</div>
					) : (
						<>
							{projectData.description ? (
								<Accordion type='single' collapsible className='w-full'>
									<AccordionItem value='description'>
										<AccordionTrigger className='text-3xl px-4 md:px-8'>
											<h1>{projectData.title}</h1>
										</AccordionTrigger>
										<AccordionContent className='text-muted-foreground px-4 md:px-8'>
											<p>{projectData.description}</p>
										</AccordionContent>
									</AccordionItem>
								</Accordion>
							) : (
								<h1 className='text-3xl px-4 md:px-8'>{projectData.title}</h1>
							)}

							<div
								className='grid grid-cols-2 gap-4 md:gap-8 px-4 md:px-8 mt-4 overflow-x-auto'
								style={{ WebkitOverflowScrolling: "touch" }}>
								{orderedWidgets.map((widget) => {
									if (
										widget.type === "Integrated DataTable" ||
										(widget.type === "datatables" &&
											widget.subtype === "integrated_dataTable")
									) {
										const config = normalizeIntegratedConfig(widget.configs)
										if (config) {
											const appW = narrowToAppWidget(widget)
											if (!appW) return null
											// overwrite configs with the normalized config
											appW.configs = config as AppWidget["configs"]
											return (
												<IntegratedDatatableWidget
													config={config}
													widget={appW}
													key={widget.id}
												/>
											)
										}
										return null
									}

									if (
										widget.type === "datatable" ||
										widget.type === "datatables"
									) {
										return <DatatableWidget widget={widget} key={widget.id} />
									}

									if (
										widget.type === "Charts" ||
										widget.type === "Line" ||
										widget.type === "bar_charts" ||
										widget.type === "area_charts" ||
										widget.type === "line_charts"
									) {
										return <ChartWidget widget={widget} key={widget.id} />
									}

									if (
										widget.type === "text_titles" &&
										widget.subtype === "section_title"
									) {
										return <SectionTitle widget={widget} key={widget.id} />
									}

									if (
										widget.type === "text_titles" &&
										widget.subtype === "text_block"
									) {
										return <TextBlock widget={widget} key={widget.id} />
									}

									return null
								})}
							</div>
						</>
					)}
				</div>
			</div>
		</>
	)
}
