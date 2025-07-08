"use client"

import { upsertWidgetAction } from "@/app/actions/dashboard/upsertWidget"
import { useProjectData } from "@/components/providers/ProjectDataProvider"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Input } from "@/components/ui/input"
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { useWidgetsStore } from "@/store/dashboard/widgetsStore"
import { useProjectConnections } from "@/hooks/projects/useProjectConnections"
import { useWidget } from "@/hooks/useWidget"
import {
	DialogMode,
	useDialogActions,
	useEditingWidget,
} from "@/store/dashboard/widgetDialogStore"
import { Widget } from "@prisma/client"
import React, { useEffect, useMemo, useState } from "react"
import useSWR from "swr"
import { WIDGET_SWR_CONFIG } from "@/lib/swrConfig"
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
	Database,
	Table,
	CheckCircle,
	AlertCircle,
	Loader2,
	ChevronRight,
} from "lucide-react"
import extractWidgetTypeInfo from "../../../../lib/extractWidgetTypeInfo"
import { useLanguage } from "@/contexts/language-context"

interface DataTableConfigProps {
	mode: DialogMode
	editingWidget: Widget | null
	editingWidgetId: string | null
	onClose: () => void
	isDialogOpen?: boolean
}

interface AvailableConnection {
	id: string
	name: string
	type: string
	status: string
	hasSchema: boolean
	tables: string[]
}

// Type for API connection response
interface ApiConnection {
	id: string
	title: string
	hasSchema: boolean
}

export const DataTableConfig: React.FC<DataTableConfigProps> = ({
	mode,
	editingWidget,
	editingWidgetId,
	onClose,
	isDialogOpen,
}) => {
	const { t } = useLanguage()
	const projectData = useProjectData()
	const projectId = projectData?.id

	// Get fresh widget data and actions from Zustand store
	const { setFreshWidgetData } = useDialogActions()
	const { currentWidget } = useEditingWidget()

	// Get fresh widget data from database when editing
	const {
		widget: freshWidget,
		isLoading: widgetLoading,
		refreshWidget,
	} = useWidget(editingWidgetId)

	// Update store with fresh widget data when it's loaded
	useEffect(() => {
		if (freshWidget) {
			setFreshWidgetData(freshWidget)
		}
	}, [freshWidget, setFreshWidgetData])

	console.log("DataTableConfig RENDER:", {
		mode,
		editingWidgetId,
		freshWidgetAvailable: !!freshWidget,
		currentWidget: currentWidget
			? { id: currentWidget.id, configs: currentWidget.configs }
			: null,
		isDialogOpen,
		widgetLoading,
	})

	// Fetch real connections for this project (always call hook)
	const {
		connections,
		isLoading: connectionsLoading,
		isError: connectionsError,
	} = useProjectConnections(projectId || "")

	// Dashboard loading states
	const dashboardLoading = connectionsLoading
	const dashboardError = connectionsError

	// Component state
	const [selectedConnectionId, setSelectedConnectionId] = useState<string>("")
	const [selectedTables, setSelectedTables] = useState<string[]>([])
	const [description, setDescription] = useState("")
	const [title, setTitle] = useState("")

	// Create connections from real database connections
	const availableConnections: AvailableConnection[] = useMemo(() => {
		if (connections && connections.length > 0) {
			return connections
				.filter((conn: ApiConnection) => conn.hasSchema)
				.map(
					(conn: ApiConnection): AvailableConnection => ({
						id: conn.id,
						name: conn.title,
						type: "postgresql",
						status: "active",
						hasSchema: conn.hasSchema,
						tables: [],
					})
				)
		}
		// No data available
		return []
	}, [connections])

	// Get available tables from selected connection using schema API
	const { data: schemaData } = useSWR(
		selectedConnectionId &&
			selectedConnectionId !== "primary" &&
			selectedConnectionId.trim() !== ""
			? `/api/getschema?connectionId=${selectedConnectionId}`
			: null,
		async (url: string) => {
			console.log("Fetching schema from:", url)
			const response = await fetch(url)
			if (!response.ok) {
				console.error(
					"Schema fetch failed:",
					response.status,
					response.statusText
				)
				throw new Error("Failed to fetch schema")
			}
			return response.json()
		},
		WIDGET_SWR_CONFIG
	)

	const availableTables = useMemo(() => {
		if (!selectedConnectionId) return []
		if (schemaData?.schema && typeof schemaData.schema === "object") {
			return Object.keys(schemaData.schema).sort((a, b) =>
				a.toLowerCase().localeCompare(b.toLowerCase())
			)
		}
		return []
	}, [selectedConnectionId, schemaData])

	// Initialize widget data for editing - simplified with Zustand
	useEffect(() => {
		console.log("DataTableConfig: Initializing with currentWidget:", {
			currentWidget: currentWidget
				? { id: currentWidget.id, configs: currentWidget.configs }
				: null,
			mode,
			isDialogOpen,
			availableConnectionsLength: availableConnections.length,
		})

		if (
			isDialogOpen &&
			mode === "edit" &&
			currentWidget &&
			currentWidget.configs
		) {
			const configs = currentWidget.configs as {
				connectionId?: string
				tables?: string[]
			}

			console.log("DataTableConfig: Widget configs:", configs)

			if (configs.connectionId) {
				setSelectedConnectionId(configs.connectionId)
			}

			if (configs.tables && Array.isArray(configs.tables)) {
				setSelectedTables(configs.tables)
			}

			setDescription(currentWidget.description || "")
			setTitle(currentWidget.title || "")
		} else if (
			isDialogOpen &&
			mode === "create" &&
			availableConnections.length > 0
		) {
			// For new widgets, auto-select the first available connection
			console.log("DataTableConfig: New widget, setting default connection")
			setSelectedConnectionId(availableConnections[0].id)
			setSelectedTables([])
			setDescription("")
			setTitle("")
		}
	}, [currentWidget, mode, isDialogOpen, availableConnections])

	// Force refresh widget data when dialog opens for editing
	useEffect(() => {
		if (isDialogOpen && mode === "edit" && editingWidgetId && refreshWidget) {
			console.log(
				"DataTableConfig: Dialog opened for editing, refreshing widget data"
			)
			refreshWidget().catch((error) => {
				console.error("DataTableConfig: Widget refresh failed:", error)
			})
		}
	}, [isDialogOpen, mode, editingWidgetId, refreshWidget])

	const handleAllTables = (checked: boolean) => {
		if (checked) {
			setSelectedTables(availableTables)
		} else {
			setSelectedTables([])
		}
	}

	const { fetchWidgets } = useWidgetsStore()
	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault()

		if (!projectId) {
			throw new Error("No projectId found")
		}

		if (!selectedConnectionId) {
			throw new Error("No connection selected")
		}

		if (selectedTables.length === 0) {
			throw new Error("No tables selected")
		}

		if (!title.trim()) {
			throw new Error("Title is required")
		}

		// Build configs based on connection type
		let configs
		if (selectedConnectionId === "primary") {
			configs = { tables: selectedTables }
		} else {
			configs = {
				connectionId: selectedConnectionId,
				tables: selectedTables,
			}
		}

		let widgetData = {
			projectId,
			type: "datatables",
			title: title.trim(),
			description,
			configs,
		}
		widgetData = { ...widgetData, ...extractWidgetTypeInfo(widgetData) }
		await upsertWidgetAction(widgetData, currentWidget?.id)
		await fetchWidgets(projectId)
		onClose()
	}

	// Show loading state
	if (!projectId) {
		return (
			<div className='flex items-center justify-center py-8'>
				<Alert>
					<AlertCircle className='h-4 w-4' />
					<AlertDescription>No project selected</AlertDescription>
				</Alert>
			</div>
		)
	}

	if (dashboardLoading || (editingWidgetId && widgetLoading)) {
		return (
			<div className='flex items-center justify-center py-8'>
				<div className='flex items-center gap-2'>
					<Loader2 className='h-4 w-4 animate-spin' />
					<span className='text-muted-foreground'>
						Loading configuration...
					</span>
				</div>
			</div>
		)
	}

	if (dashboardError) {
		return (
			<Alert variant='destructive'>
				<AlertCircle className='h-4 w-4' />
				<AlertDescription>
					Error loading dashboard data: {dashboardError}
				</AlertDescription>
			</Alert>
		)
	}

	return (
		<form onSubmit={handleSubmit} className='space-y-6'>
			{/* Title Section */}
			<div>
				<div className='flex items-center gap-2 mb-1'>
					<h3 className='text-lg font-medium'>{t("datatable_widget_title")}</h3>
					<Badge variant='destructive' className='text-xs'>
						{t("datatable_required")}
					</Badge>
				</div>
				<p className='text-sm text-muted-foreground mb-2'>
					{t("datatable_enter_title")}
				</p>
				<Input
					type='text'
					className='input input-bordered w-full min-h-[40px] rounded-md px-3 py-2 border'
					value={title}
					onChange={(e) => setTitle(e.target.value)}
					required
					maxLength={100}
				/>
			</div>
			{/* Description Section */}
			<div>
				<div className='flex items-center gap-2 mb-1'>
					<h3 className='text-lg font-medium'>
						{t("datatable_widget_description")}
					</h3>
				</div>
				<p className='text-sm text-muted-foreground mb-2'>
					{t("datatable_add_optional_description")}
				</p>
				<Textarea
					value={description}
					onChange={(e) => setDescription(e.target.value)}
					className='min-h-[80px]'
				/>
			</div>
			{/* Database Connection Section */}
			<Card>
				<CardHeader>
					<CardTitle className='flex items-center gap-2 text-lg'>
						<Database className='h-5 w-5' />
						{t("datatable_select_connection")}
						<Badge variant='destructive' className='text-xs'>
							{t("datatable_required")}
						</Badge>
					</CardTitle>
					<CardDescription>
						{t("datatable_select_connection_desc")}
					</CardDescription>
				</CardHeader>
				<CardContent className='space-y-3'>
					<Select
						value={selectedConnectionId}
						onValueChange={setSelectedConnectionId}>
						<SelectTrigger className='w-full'>
							<SelectValue
								placeholder={t("datatable_choose_connection_placeholder")}
							/>
						</SelectTrigger>
						<SelectContent>
							{availableConnections.map((connection) => (
								<SelectItem key={connection.id} value={connection.id}>
									<div className='flex items-center gap-2'>
										<Database className='h-4 w-4' />
										<span>{connection.name}</span>
										<Badge variant='secondary' className='ml-auto text-xs'>
											{connection.type}
										</Badge>
									</div>
								</SelectItem>
							))}
						</SelectContent>
					</Select>

					{availableConnections.length === 0 && (
						<Alert>
							<AlertCircle className='h-4 w-4' />
							<AlertDescription>
								{t("datatable_no_connections")}
							</AlertDescription>
						</Alert>
					)}
				</CardContent>
			</Card>

			{/* Tables Selection Section */}
			{selectedConnectionId && availableTables.length > 0 && (
				<Card>
					<CardHeader>
						<div className='flex items-center justify-between'>
							<div className='flex items-center gap-2'>
								<Table className='h-5 w-5' />
								<CardTitle className='text-lg'>
									{t("datatable_select_tables")}
								</CardTitle>
								<Badge variant='destructive' className='text-xs'>
									{t("datatable_required")}
								</Badge>
							</div>
							{availableTables.length > 1 && (
								<div className='flex items-center gap-2'>
									<Label htmlFor='all' className='text-xs font-medium'>
										{t("datatable_select_all")}
									</Label>
									<Switch
										id='all'
										checked={selectedTables.length === availableTables.length}
										onCheckedChange={handleAllTables}
									/>
								</div>
							)}
						</div>
						<CardDescription>
							{t("datatable_choose_tables_desc")}
						</CardDescription>
					</CardHeader>
					<CardContent>
						<ScrollArea className='h-48 w-full rounded-md border'>
							<div className='p-4 space-y-3'>
								{availableTables.map((table: string, index: number) => (
									<div key={table} className='space-y-3'>
										{index !== 0 && <Separator />}
										<div className='flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors'>
											<Switch
												id={table}
												checked={selectedTables.includes(table)}
												onCheckedChange={(checked) => {
													setSelectedTables((prev) =>
														checked
															? [...prev, table]
															: prev.filter((t) => t !== table)
													)
												}}
											/>
											<Label
												htmlFor={table}
												className='flex-1 cursor-pointer font-medium'>
												{table.toUpperCase()}
											</Label>
											{selectedTables.includes(table) && (
												<CheckCircle className='h-4 w-4 text-green-600' />
											)}
										</div>
									</div>
								))}
							</div>
						</ScrollArea>
						<div className='mt-3 text-sm text-muted-foreground'>
							{selectedTables.length} / {availableTables.length}{" "}
							{t("datatable_tables_selected")}
						</div>
					</CardContent>
				</Card>
			)}

			{/* No Tables Found */}
			{selectedConnectionId && availableTables.length === 0 && (
				<Card>
					<CardContent className='pt-6'>
						<div className='text-center py-8 border-2 border-dashed border-muted rounded-lg'>
							<Table className='h-12 w-12 mx-auto text-muted-foreground mb-3' />
							<p className='text-muted-foreground font-medium'>
								{t("datatable_no_tables_found")}
							</p>
							<p className='text-sm text-muted-foreground mt-1'>
								{t("datatable_no_tables_accessible")}
							</p>
						</div>
					</CardContent>
				</Card>
			)}

			{/* Action Buttons */}
			<div className='flex items-center justify-between pt-4'>
				<Button variant='outline' type='button' onClick={onClose}>
					{t("datatable_cancel")}
				</Button>
				<Button
					type='submit'
					disabled={!selectedConnectionId || selectedTables.length === 0}
					className='min-w-[140px]'>
					{editingWidget ? (
						<>
							<CheckCircle className='h-4 w-4 mr-2' />
							{t("datatable_update")}
						</>
					) : (
						<>
							<ChevronRight className='h-4 w-4 mr-2' />
							{t("datatable_create")}
						</>
					)}
				</Button>
			</div>
		</form>
	)
}
