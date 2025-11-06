// src/components/dashboard/widgets/datatable/data-table.tsx
"use client"

import {
	ColumnDef,
	ColumnFiltersState,
	flexRender,
	getCoreRowModel,
	getFilteredRowModel,
	getPaginationRowModel,
	getSortedRowModel,
	SortingState,
	useReactTable,
} from "@tanstack/react-table"

import { Button } from "@/components/ui/button"
import {
	DropdownMenu,
	DropdownMenuCheckboxItem,
	DropdownMenuContent,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table"
import { useLanguage } from "@/contexts/language-context"
import {
	ChevronLeft,
	ChevronRight,
	ChevronsLeft,
	ChevronsRight,
	GripVertical,
	SlidersHorizontal,
} from "lucide-react"
import { useMemo, useState } from "react"
import type { ColumnFilterMeta } from "./ColumnFilterDialog"
import { ColumnFilterDialog } from "./ColumnFilterDialog"
import { jsonSmartFilterFn, numberCustomFilterFn } from "./datatableColumns"

// Helper to safely extract a usable column id (prefer accessorKey when present)
export function getValidColumnId<TData, TValue>(col: ColumnDef<TData, TValue>) {
	// ColumnDef accessorKey can be a string or a function; narrow safely using an intersection
	if (Object.prototype.hasOwnProperty.call(col, "accessorKey")) {
		const typed = col as ColumnDef<TData, TValue> & { accessorKey?: string }
		if (typeof typed.accessorKey === "string") return typed.accessorKey
	}
	return String(col.id)
}

interface DataTableProps<TData, TValue> {
	columns: ColumnDef<TData, TValue>[]
	data: TData[]
	searchPlaceholder?: string
	columnFilters?: ColumnFiltersState
	onColumnFiltersChange?: (filters: ColumnFiltersState) => void
}

// Utility function to calculate minimum column width based on header text
function getMinColWidth(headerText: string) {
	return Math.max(96, headerText.length * 10 + 24 + 20 + 12 + 24)
}

export function DataTable<TData, TValue>({
	columns,
	data,
	tableKey,
	columnFilters: externalColumnFilters,
	onColumnFiltersChange,
	columnVisibility: externalColumnVisibility,
	onColumnVisibilityChange,
	columnOrder: externalColumnOrder,
	onColumnOrderChange,
}: DataTableProps<TData, TValue> & {
	tableKey?: string
	columnVisibility?: Record<string, boolean>
	onColumnVisibilityChange?: (v: Record<string, boolean>) => void
	columnOrder?: string[]
	onColumnOrderChange?: (o: string[]) => void
}) {
	const { t } = useLanguage()
	const [sorting, setSorting] = useState<SortingState>([])
	const [internalColumnFilters, setInternalColumnFilters] =
		useState<ColumnFiltersState>([])
	const [globalFilter, setGlobalFilter] = useState("")
	const [internalColumnVisibility, setInternalColumnVisibility] = useState<
		Record<string, boolean>
	>({})
	const [internalColumnOrder, setInternalColumnOrder] = useState<string[]>([])

	// Valid column IDs
	const validColumnIds = useMemo(
		() => columns.map((c) => getValidColumnId(c)).filter(Boolean),
		[columns]
	)

	// Memoize and sanitize filters: only those that exist in columns
	const rawColumnFilters =
		externalColumnFilters !== undefined
			? externalColumnFilters
			: internalColumnFilters
	const columnFilters = useMemo(
		() =>
			Array.isArray(rawColumnFilters)
				? rawColumnFilters.filter((f) => validColumnIds.includes(f.id))
				: [],
		[rawColumnFilters, validColumnIds]
	)
	// Create safe handlers that accept either a value or an updater function
	// (the TanStack OnChangeFn may call with an updater). We compute the
	// next state synchronously from the current `columnFilters` and then
	// forward to either the external handler or the internal setter.
	const handleColumnFiltersChange = (
		updaterOrValue:
			| ColumnFiltersState
			| ((old: ColumnFiltersState) => ColumnFiltersState)
	) => {
		const next =
			typeof updaterOrValue === "function"
				? (updaterOrValue as (old: ColumnFiltersState) => ColumnFiltersState)(
						columnFilters
				  )
				: updaterOrValue
		if (onColumnFiltersChange) onColumnFiltersChange(next as ColumnFiltersState)
		else setInternalColumnFilters(next as ColumnFiltersState)
	}

	// Memoize and sanitize columnVisibility
	const rawColumnVisibility =
		externalColumnVisibility !== undefined
			? externalColumnVisibility
			: internalColumnVisibility
	const columnVisibility = useMemo(
		() =>
			rawColumnVisibility
				? Object.fromEntries(
						Object.entries(rawColumnVisibility).filter(([k]) =>
							validColumnIds.includes(k)
						)
				  )
				: {},
		[rawColumnVisibility, validColumnIds]
	)
	const handleColumnVisibilityChange = (
		updaterOrValue:
			| Record<string, boolean>
			| ((old: Record<string, boolean>) => Record<string, boolean>)
	) => {
		const next =
			typeof updaterOrValue === "function"
				? (
						updaterOrValue as (
							old: Record<string, boolean>
						) => Record<string, boolean>
				  )(columnVisibility)
				: updaterOrValue
		if (onColumnVisibilityChange) onColumnVisibilityChange(next)
		else setInternalColumnVisibility(next)
	}

	// Memoize and sanitize columnOrder
	const rawColumnOrder =
		externalColumnOrder !== undefined
			? externalColumnOrder
			: internalColumnOrder
	const columnOrder = useMemo(
		() =>
			Array.isArray(rawColumnOrder)
				? rawColumnOrder.filter((id) => validColumnIds.includes(id))
				: [],
		[rawColumnOrder, validColumnIds]
	)
	const handleColumnOrderChange = (
		updaterOrValue: string[] | ((old: string[]) => string[])
	) => {
		const next =
			typeof updaterOrValue === "function"
				? (updaterOrValue as (old: string[]) => string[])(columnOrder)
				: updaterOrValue
		if (onColumnOrderChange) onColumnOrderChange(next)
		else setInternalColumnOrder(next)
	}

	const table = useReactTable({
		data,
		columns,
		getCoreRowModel: getCoreRowModel(),
		getPaginationRowModel: getPaginationRowModel(),
		getSortedRowModel: getSortedRowModel(),
		getFilteredRowModel: getFilteredRowModel(),
		onSortingChange: setSorting,
		onColumnFiltersChange: handleColumnFiltersChange,
		onGlobalFilterChange: setGlobalFilter,
		onColumnVisibilityChange: handleColumnVisibilityChange,
		onColumnOrderChange: handleColumnOrderChange,
		filterFns: {
			numberCustom: numberCustomFilterFn,
			jsonSmart: jsonSmartFilterFn,
		},
		state: {
			sorting,
			columnFilters,
			globalFilter,
			columnVisibility,
			columnOrder,
		},
		initialState: {
			pagination: {
				pageSize: 20,
			},
		},
		enableSorting: true,
		enableColumnResizing: true,
		columnResizeMode: "onChange",
	})

	return (
		<div
			key={tableKey ? `${tableKey}-${columns.length}` : undefined}
			className='space-y-4'>
			{/* Search & Column Selector */}
			<div className='flex items-center justify-between gap-2'>
				<Input
					placeholder={t("search_in", { table: String(tableKey) })}
					value={globalFilter ?? ""}
					onChange={(event) => setGlobalFilter(String(event.target.value))}
					className='max-w-sm'
				/>
				<DropdownMenu>
					<DropdownMenuTrigger asChild>
						<Button variant='outline' size='sm' className='ml-2'>
							<SlidersHorizontal className='w-4 h-4 mr-2' /> {t("columns")}
						</Button>
					</DropdownMenuTrigger>
					<DropdownMenuContent align='end'>
						{table.getAllLeafColumns().map((column) =>
							column.columnDef.enableColumnFilter === false ? null : (
								<DropdownMenuCheckboxItem
									key={column.id}
									className='capitalize'
									checked={column.getIsVisible()}
									onCheckedChange={() => column.toggleVisibility()}>
									{column.columnDef.header as string}
								</DropdownMenuCheckboxItem>
							)
						)}
					</DropdownMenuContent>
				</DropdownMenu>
			</div>

			{/* Table */}
			<ScrollArea className='rounded-md border w-full'>
				<div style={{ minWidth: 900 }}>
					<Table className='min-w-full' style={{ tableLayout: "auto" }}>
						<TableHeader>
							{table.getHeaderGroups().map((headerGroup) => (
								<TableRow key={headerGroup.id}>
									{headerGroup.headers.map((header) => {
										const colMeta = header.column.columnDef.meta as
											| ColumnFilterMeta
											| undefined
										// Calculate dynamic minimum width based on header text
										const headerText =
											typeof header.column.columnDef.header === "string"
												? header.column.columnDef.header
												: ""
										const minColWidth = getMinColWidth(headerText)
										return (
											<TableHead
												key={header.id}
												style={{
													width: header.getSize(),
													minWidth: minColWidth,
													position: "relative",
												}}
												className={
													header.column.getCanSort()
														? "cursor-pointer select-none group"
														: undefined
												}
												onClick={(e) => {
													// Ignore sort if filter was active in last 250ms
													if (typeof window !== "undefined") {
														const last = (
															window as Window & {
																__datatableFilterDialogLastActive?: number
															}
														).__datatableFilterDialogLastActive
														if (last && Date.now() - last < 250) return
													}
													// Don't sort if the click was on the resizer or a child of the resizer
													let el = e.target as HTMLElement | null
													// Prevent sort if click is from filter popover or trigger
													if (
														(e.target as HTMLElement)?.closest(
															".filter-trigger, .filter-popover"
														)
													)
														return
													while (el) {
														if (el.classList?.contains("resize-grip")) return
														el = el.parentElement
													}
													header.column.getToggleSortingHandler()?.(e)
												}}>
												<div className='flex items-center gap-2 w-full min-w-0'>
													{/* Header + filter + sort icon in one line */}
													<span className='flex items-center gap-1 min-w-0 truncate'>
														{typeof header.column.columnDef.header ===
														"string" ? (
															<span className='truncate font-medium'>
																{header.column.columnDef.header}
															</span>
														) : (
															flexRender(
																header.column.columnDef.header,
																header.getContext()
															)
														)}
														{header.column.columnDef.enableColumnFilter !==
															false && (
															<ColumnFilterDialog
																type={(() => {
																	// Detect if it is a JSON column by filterFn
																	if (
																		String(header.column.columnDef.filterFn) ===
																		"jsonSmart"
																	)
																		return "json"
																	// If meta.filterType is 'select' we use 'string' as the UI type
																	if (colMeta?.filterType === "select")
																		return "string"
																	return (
																		(header.column.columnDef.meta?.type as
																			| "number"
																			| "string"
																			| "date"
																			| "boolean"
																			| "array"
																			| "json") || "string"
																	)
																})()}
																columnId={header.column.id}
																currentFilter={(() => {
																	const f = columnFilters.find(
																		(f) => f.id === header.column.id
																	)
																	if (!f) return undefined
																	// Pass operator if exists
																	const op = (
																		f as {
																			operator?:
																				| "eq"
																				| "gt"
																				| "lt"
																				| "between"
																				| "contains"
																		}
																	).operator
																	return {
																		id: f.id,
																		value: f.value as
																			| string
																			| number
																			| boolean
																			| null,
																		operator: op,
																	}
																})()}
																onApply={(filterValue) => {
																	if (
																		typeof window !== "undefined" &&
																		window.event
																	) {
																		window.event.stopPropagation()
																	}
																	handleColumnFiltersChange(
																		(prev: ColumnFiltersState) => {
																			const others = prev.filter(
																				(f) => f.id !== header.column.id
																			)
																			return filterValue.value == null ||
																				filterValue.value === ""
																				? others
																				: [...others, filterValue]
																		}
																	)
																}}
																onReset={() => {
																	handleColumnFiltersChange(
																		(prev: ColumnFiltersState) =>
																			prev.filter(
																				(f) => f.id !== header.column.id
																			)
																	)
																}}
																triggerProps={{
																	onClick: (e: React.MouseEvent) => {
																		e.stopPropagation()
																	},
																}}
																meta={colMeta}
															/>
														)}
														{header.column.getCanSort() &&
															(header.column.getIsSorted() === "asc" ? (
																<span className='ml-1'>▲</span>
															) : header.column.getIsSorted() === "desc" ? (
																<span className='ml-1'>▼</span>
															) : (
																<span className='ml-1 opacity-30'>⇅</span>
															))}
													</span>
													{/* Resizer continues to the right */}
													{header.column.getCanResize() && (
														<div
															onMouseDown={(e) => {
																e.stopPropagation()
																header.getResizeHandler()(e)
															}}
															onTouchStart={(e) => {
																e.stopPropagation()
																header.getResizeHandler()(e)
															}}
															className={`resize-grip absolute right-0 top-0 h-full w-3 z-20 flex items-center justify-center group-hover:bg-accent/20 ${
																header.column.getIsResizing()
																	? "bg-accent/40"
																	: ""
															}`}
															style={{
																userSelect: "none",
																cursor: "col-resize",
															}}>
															<GripVertical
																size={14}
																strokeWidth={1.2}
																className='text-muted-foreground'
															/>
														</div>
													)}
												</div>
											</TableHead>
										)
									})}
								</TableRow>
							))}
						</TableHeader>
						<TableBody>
							{table.getRowModel().rows?.length ? (
								table.getRowModel().rows.map((row) => (
									<TableRow
										key={row.id}
										data-state={row.getIsSelected() && "selected"}>
										{row.getVisibleCells().map((cell) => (
											<TableCell
												key={cell.id}
												className='truncate align-middle'>
												{flexRender(
													cell.column.columnDef.cell,
													cell.getContext()
												)}
											</TableCell>
										))}
									</TableRow>
								))
							) : (
								<TableRow>
									<TableCell
										colSpan={columns.length}
										className='h-24 text-center'>
										{t("no_results")}
									</TableCell>
								</TableRow>
							)}
						</TableBody>
					</Table>
				</div>
				<ScrollBar orientation='horizontal' />
			</ScrollArea>

			{/* Pagination */}
			<div className='flex items-center justify-between flex-col gap-3 md:flex-row'>
				<div className='flex items-center gap-2 h-5'>
					<div className='text-sm text-muted-foreground ml-auto'>
						{t("rows_count", {
							filtered: String(table.getFilteredRowModel().rows.length),
							total: String(data.length),
						})}
					</div>
					<Separator
						orientation='vertical'
						className='h-full bg-muted-foreground'
					/>
					<div className='text-sm text-muted-foreground'>
						{t("page_of", {
							page: String(table.getState().pagination.pageIndex + 1),
							total: String(table.getPageCount()),
						})}
					</div>
				</div>
				<div className='flex items-center gap-2'>
					<span className='text-xs text-muted-foreground'>{t("rows")}</span>
					<Select
						value={String(table.getState().pagination.pageSize)}
						onValueChange={(v) => table.setPageSize(Number(v))}>
						<SelectTrigger
							className='w-20 h-8 text-xs'
							aria-label={t("rows_per_page")}>
							<SelectValue />
						</SelectTrigger>
						<SelectContent>
							{[20, 50, 100].map((size) => (
								<SelectItem key={size} value={String(size)}>
									{size}
								</SelectItem>
							))}
						</SelectContent>
					</Select>
					<Button
						variant='outline'
						size='sm'
						onClick={() => table.setPageIndex(0)}
						disabled={!table.getCanPreviousPage()}
						aria-label={t("first_page")}
						aria-disabled={!table.getCanPreviousPage()}>
						<ChevronsLeft className='h-4 w-4' aria-hidden='true' />
					</Button>
					<Button
						variant='outline'
						size='sm'
						onClick={() => table.previousPage()}
						disabled={!table.getCanPreviousPage()}
						aria-label={t("previous_page")}
						aria-disabled={!table.getCanPreviousPage()}>
						<ChevronLeft className='h-4 w-4' aria-hidden='true' />
					</Button>
					<Button
						variant='outline'
						size='sm'
						onClick={() => table.nextPage()}
						disabled={!table.getCanNextPage()}
						aria-label={t("next_page")}
						aria-disabled={!table.getCanNextPage()}>
						<ChevronRight className='h-4 w-4' aria-hidden='true' />
					</Button>
					<Button
						variant='outline'
						size='sm'
						onClick={() => table.setPageIndex(table.getPageCount() - 1)}
						disabled={!table.getCanNextPage()}
						aria-label={t("last_page")}
						aria-disabled={!table.getCanNextPage()}>
						<ChevronsRight className='h-4 w-4' aria-hidden='true' />
					</Button>
				</div>
			</div>
		</div>
	)
}
