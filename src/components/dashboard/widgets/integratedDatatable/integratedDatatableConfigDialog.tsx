import React, { useEffect, useState } from "react"
// Removed Dialog imports for pure form
import { Button } from "@/components/ui/button"
import { useProjectData } from "@/components/providers/ProjectDataProvider"
import { useProjectConnections } from "@/hooks/projects/useProjectConnections"
import { upsertWidgetAction } from "@/app/actions/dashboard/upsertWidget"
import { useWidgetsStore } from "@/store/dashboard/widgetsStore"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { Widget } from "@prisma/client"
import { Input } from "@/components/ui/input"
import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from "@/components/ui/accordion_simple"

interface WidgetConfig {
	[key: string]: unknown
}
import { Label } from "@/components/ui/label"
import { useLanguage } from "@/contexts/language-context"
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Separator } from "@/components/ui/separator"
import {
	Database,
	Table,
	CheckCircle,
	AlertCircle,
	Loader2,
	ChevronRight,
	// Link,
	// DatabaseIcon,
} from "lucide-react"

interface ConnectionOption {
	id: string
	title: string
	isValid?: boolean
}

interface CompatibleTablesResponse {
	compatibleTables: string[]
	details: Record<string, { columns: { name: string; type: string }[] }>
}

interface IntegratedDatatableConfig extends WidgetConfig {
	connectionIds: string[]
	tables: string[]
}

interface IntegratedDatatableConfigDialogProps {
	editingWidget?: Widget | null
	onClose: () => void
	isDialogOpen?: boolean // for compatibility, not used here
}

const IntegratedDatatableConfigDialog: React.FC<
	IntegratedDatatableConfigDialogProps
> = ({
	editingWidget,
	onClose,
	// isDialogOpen,
}) => {
	const projectData = useProjectData()
	const { t } = useLanguage()
	const projectId = projectData?.id
	const {
		connections,
		isLoading: connectionsLoading,
		isError: connectionsError,
	} = useProjectConnections(projectId || "")

	// Initialize config if editing
	const initialConfig =
		(editingWidget?.configs as IntegratedDatatableConfig) || {}
	const [selectedConnections, setSelectedConnections] = useState<string[]>(
		initialConfig.connectionIds || []
	)
	const [compatibleTables, setCompatibleTables] = useState<string[]>([])
	const [selectedTables, setSelectedTables] = useState<string[]>(
		initialConfig.tables || []
	)
	const [widgetDescription, setWidgetDescription] = useState<string>(
		editingWidget?.description || ""
	)
	const [isLoadingTables, setIsLoadingTables] = useState(false)
	const [title, setTitle] = useState(editingWidget?.title || "")

	// --- Select All Connections ---
	const handleAllConnections = (checked: boolean) => {
		if (checked) {
			const validIds = connections
				.filter((conn: ConnectionOption) => conn.isValid === true)
				.map((conn: ConnectionOption) => conn.id)
			setSelectedConnections(validIds)
		} else {
			setSelectedConnections([])
		}
	}

	// --- Select All Tables ---
	const handleAllTables = (checked: boolean) => {
		if (checked) {
			setSelectedTables(compatibleTables)
		} else {
			setSelectedTables([])
		}
	}

	// Fetch compatible tables when selected connections change
	useEffect(() => {
		if (selectedConnections.length < 2) {
			setCompatibleTables([])
			setSelectedTables([])
			return
		}

		setIsLoadingTables(true)
		fetch("/api/compatible-tables", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ connectionIds: selectedConnections }),
		})
			.then((res) => res.json())
			.then((data: CompatibleTablesResponse) => {
				setCompatibleTables(data.compatibleTables || [])
				setSelectedTables((prev) =>
					Array.isArray(data.compatibleTables)
						? prev.filter((t) => data.compatibleTables.includes(t))
						: []
				)
			})
			.catch((error) => {
				console.error("Error fetching compatible tables:", error)
			})
			.finally(() => {
				setIsLoadingTables(false)
			})
	}, [selectedConnections])

	const { fetchWidgets } = useWidgetsStore()

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault()
		if (selectedConnections.length < 2 || selectedTables.length === 0) return
		if (!title.trim()) return
		const configs = {
			connectionIds: selectedConnections,
			tables: selectedTables,
		}
		await upsertWidgetAction(
			{
				type: "datatables",
				subtype: "integrated_dataTable",
				title: title.trim(),
				description: widgetDescription,
				configs,
				projectId: projectId,
			},
			editingWidget?.id
		)
		// Always pass projectId to fetchWidgets for correct reload
		if (projectId) {
			await fetchWidgets(projectId)
		} else {
			await fetchWidgets()
		}
		onClose()
	}

	// Loading states
	if (connectionsLoading) {
		return (
			<div className='flex items-center justify-center py-8'>
				<div className='flex items-center gap-2'>
					<Loader2 className='h-4 w-4 animate-spin' />
					<span className='text-muted-foreground'>Loading connections...</span>
				</div>
			</div>
		)
	}

	if (connectionsError) {
		return (
			<Alert variant='destructive'>
				<AlertCircle className='h-4 w-4' />
				<AlertDescription>
					Error loading connections: {connectionsError}
				</AlertDescription>
			</Alert>
		)
	}

	// Pure form: no dialog, no header, just the form fields and sticky footer
	return (
		<form onSubmit={handleSubmit} className='space-y-6'>
			{/* Help Section */}
			<Accordion type='single' collapsible className='w-full border-b-2'>
				<AccordionItem value='help'>
					<AccordionTrigger>
						<div className='flex items-center gap-2 font-bold'>
							<AlertCircle className='h-4 w-4' />
							{t("multi_db_widget_help_title")}
						</div>
					</AccordionTrigger>
					<AccordionContent>
						<div className='text-sm text-muted-foreground'>
							{t("multi_db_widget_help_1")}
							<br />
							<br />
							{t("multi_db_widget_help_2")}
						</div>
					</AccordionContent>
				</AccordionItem>
			</Accordion>
			{/* Title Section */}
			<div>
				<div className='flex items-center gap-2 mb-1'>
					<h3 className='text-lg font-medium'>Widget Title</h3>
					<Badge variant='destructive' className='text-xs'>
						Required
					</Badge>
				</div>
				<p className='text-sm text-muted-foreground mb-2'>
					Enter a title for this integrated datatable widget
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
					<h3 className='text-lg font-medium'>Widget Description</h3>
				</div>
				<p className='text-sm text-muted-foreground mb-2'>
					Add an optional description to help identify this integrated datatable
					widget
				</p>
				<Textarea
					value={widgetDescription}
					onChange={(e) => setWidgetDescription(e.target.value)}
					className='min-h-[80px]'
				/>
			</div>
			{/* Connections Selection */}
			<Card>
				<CardHeader className='pb-3'>
					<CardTitle className='flex items-center gap-2 justify-between text-lg'>
						<div className='flex items-center gap-2'>
							<Database className='h-5 w-5' />
							Select Connections
							<Badge variant='destructive' className='text-xs'>
								Required
							</Badge>
						</div>
						<div className='flex items-center gap-2'>
							<Label htmlFor='all-connections' className='text-xs font-medium'>
								Select all
							</Label>
							<Switch
								id='all-connections'
								checked={
									selectedConnections.length ===
										connections.filter(
											(conn: ConnectionOption) => conn.isValid === true
										).length &&
									connections.filter(
										(conn: ConnectionOption) => conn.isValid === true
									).length > 0
								}
								onCheckedChange={handleAllConnections}
							/>
						</div>
					</CardTitle>
					<CardDescription>
						Choose at least two database connections to integrate
					</CardDescription>
				</CardHeader>
				<CardContent>
					<ScrollArea className='h-48 w-full rounded-md border'>
						<div className='p-4 space-y-3'>
							{connections
								.filter((conn: ConnectionOption) => conn.isValid === true)
								.map((conn: ConnectionOption, index: number) => (
									<div key={conn.id} className='space-y-3'>
										{index !== 0 && <Separator />}
										<div className='flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors'>
											<Switch
												id={conn.id}
												checked={selectedConnections.includes(conn.id)}
												onCheckedChange={(checked) => {
													setSelectedConnections((prev) =>
														checked
															? [...prev, conn.id]
															: prev.filter((id) => id !== conn.id)
													)
												}}
											/>
											<Label
												htmlFor={conn.id}
												className='flex-1 cursor-pointer font-medium'>
												{conn.title}
											</Label>
											{selectedConnections.includes(conn.id) && (
												<CheckCircle className='h-4 w-4 text-green-600' />
											)}
										</div>
									</div>
								))}
						</div>
					</ScrollArea>
					<div className='mt-3 text-sm text-muted-foreground'>
						{selectedConnections.length} of {connections.length} connections
						selected
					</div>
					{selectedConnections.length < 2 && (
						<div className='mt-2 text-xs text-amber-600'>
							Select at least two connections to continue
						</div>
					)}
				</CardContent>
			</Card>
			{/* Compatible Tables */}
			{selectedConnections.length >= 2 && (
				<Card>
					<CardHeader>
						<CardTitle className='flex items-center gap-2 justify-between text-lg'>
							<div className='flex items-center gap-2'>
								<Table className='h-5 w-5' />
								Select Tables
								<Badge variant='destructive' className='text-xs'>
									Required
								</Badge>
							</div>
							<div className='flex items-center gap-2'>
								<Label htmlFor='all-tables' className='text-xs font-medium'>
									Select all
								</Label>
								<Switch
									id='all-tables'
									checked={
										selectedTables.length === compatibleTables.length &&
										compatibleTables.length > 0
									}
									onCheckedChange={handleAllTables}
								/>
							</div>
						</CardTitle>
						<CardDescription>
							Choose tables that exist in all selected databases with compatible
							schemas
						</CardDescription>
					</CardHeader>
					<CardContent>
						{isLoadingTables ? (
							<div className='flex items-center justify-center py-8'>
								<div className='flex items-center gap-2'>
									<Loader2 className='h-4 w-4 animate-spin' />
									<span className='text-muted-foreground'>
										Finding compatible tables...
									</span>
								</div>
							</div>
						) : compatibleTables.length === 0 ? (
							<Alert>
								<AlertCircle className='h-4 w-4' />
								<AlertDescription>
									{t("multi_db_widget_no_compatible_tables")}
								</AlertDescription>
							</Alert>
						) : (
							<>
								<div className='text-xs text-muted-foreground mb-3'>
									{t("multi_db_widget_tables_help")}
								</div>
								<ScrollArea className='h-48 w-full rounded-md border'>
									<div className='p-4 space-y-3'>
										{compatibleTables.map((table, index) => (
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
														{table}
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
									{selectedTables.length} of {compatibleTables.length}{" "}
									compatible tables selected
								</div>
							</>
						)}
					</CardContent>
				</Card>
			)}
			{/* Sticky Footer */}
			<div className='flex items-center justify-between pt-4 border-t'>
				<Button variant='outline' type='button' onClick={onClose}>
					Cancel
				</Button>
				<Button
					type='submit'
					disabled={
						selectedConnections.length < 2 || selectedTables.length === 0
					}
					className='min-w-[140px]'>
					{editingWidget ? (
						<>
							<CheckCircle className='h-4 w-4 mr-2' />
							Update Integrated Datatable
						</>
					) : (
						<>
							<ChevronRight className='h-4 w-4 mr-2' />
							Create Integrated Datatable
						</>
					)}
				</Button>
			</div>
		</form>
	)
}

export default IntegratedDatatableConfigDialog
