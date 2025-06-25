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
    useReactTable
} from "@tanstack/react-table"

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"

import { Button } from "@/components/ui/button"
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, GripVertical, SlidersHorizontal } from "lucide-react"
import { useState, useMemo } from "react"
import { ColumnFilterDialog } from "./ColumnFilterDialog"
import { jsonSmartFilterFn, numberCustomFilterFn } from "./datatableColumns"

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
  searchPlaceholder?: string
  columnFilters?: ColumnFiltersState
  onColumnFiltersChange?: (filters: ColumnFiltersState) => void
}

// Utilidad para calcular el ancho mínimo de columna
function getMinColWidth(headerText: string) {
  return Math.max(96, headerText.length * 10 + 24 + 20 + 12 + 24);
}

export function DataTable<TData, TValue>({
  columns,
  data,
  searchPlaceholder = "Filter...",
  tableKey,
  columnFilters: externalColumnFilters,
  onColumnFiltersChange,
  columnVisibility: externalColumnVisibility,
  onColumnVisibilityChange,
  columnOrder: externalColumnOrder,
  onColumnOrderChange,
}: DataTableProps<TData, TValue> & {
  tableKey?: string,
  columnVisibility?: Record<string, boolean>,
  onColumnVisibilityChange?: (v: Record<string, boolean>) => void,
  columnOrder?: string[],
  onColumnOrderChange?: (o: string[]) => void,
}) {
  const [sorting, setSorting] = useState<SortingState>([])
  const [internalColumnFilters, setInternalColumnFilters] = useState<ColumnFiltersState>([])
  const [globalFilter, setGlobalFilter] = useState("")
  const [internalColumnVisibility, setInternalColumnVisibility] = useState<Record<string, boolean>>({})
  const [internalColumnOrder, setInternalColumnOrder] = useState<string[]>([])

  // IDs válidos de columnas
  const validColumnIds = useMemo(() => columns.map(c => typeof c.accessorKey === "string" ? c.accessorKey : c.id).filter(Boolean), [columns]);

  // Memoizar y sanitizar filtros: solo los que existen en columns
  const rawColumnFilters = externalColumnFilters !== undefined ? externalColumnFilters : internalColumnFilters;
  const columnFilters = useMemo(() =>
    Array.isArray(rawColumnFilters)
      ? rawColumnFilters.filter(f => validColumnIds.includes(f.id))
      : [],
    [rawColumnFilters, validColumnIds]
  );
  const setColumnFilters = onColumnFiltersChange || setInternalColumnFilters;

  // Memoizar y sanitizar columnVisibility
  const rawColumnVisibility = externalColumnVisibility !== undefined ? externalColumnVisibility : internalColumnVisibility;
  const columnVisibility = useMemo(() =>
    rawColumnVisibility
      ? Object.fromEntries(Object.entries(rawColumnVisibility).filter(([k]) => validColumnIds.includes(k)))
      : {},
    [rawColumnVisibility, validColumnIds]
  );
  const setColumnVisibility = onColumnVisibilityChange || setInternalColumnVisibility;

  // Memoizar y sanitizar columnOrder
  const rawColumnOrder = externalColumnOrder !== undefined ? externalColumnOrder : internalColumnOrder;
  const columnOrder = useMemo(() =>
    Array.isArray(rawColumnOrder)
      ? rawColumnOrder.filter(id => validColumnIds.includes(id))
      : [],
    [rawColumnOrder, validColumnIds]
  );
  const setColumnOrder = onColumnOrderChange || setInternalColumnOrder;

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    onColumnVisibilityChange: setColumnVisibility,
    onColumnOrderChange: setColumnOrder,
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
        pageSize: 20, // Cambia el valor por defecto a 20
      },
    },
    enableSorting: true,
    enableColumnResizing: true,
    columnResizeMode: "onChange",
    // El globalFilterFn por defecto de TanStack Table ya usará el filterFn de la columna si está definido
  })

  return (
    <div key={tableKey ? `${tableKey}-${columns.length}` : undefined} className="space-y-4">
      {/* Search & Column Selector */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <Input
          placeholder={searchPlaceholder}
          value={globalFilter ?? ""}
          onChange={(event) => setGlobalFilter(String(event.target.value))}
          className="max-w-sm"
        />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="ml-2">
              <SlidersHorizontal className="w-4 h-4 mr-2" /> Columns
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {table.getAllLeafColumns().map((column) => (
              column.columnDef.enableColumnFilter === false ? null : (
                <DropdownMenuCheckboxItem
                  key={column.id}
                  className="capitalize"
                  checked={column.getIsVisible()}
                  onCheckedChange={() => column.toggleVisibility()}
                >
                  {column.columnDef.header as string}
                </DropdownMenuCheckboxItem>
              )
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        {/* <div className="text-sm text-muted-foreground ml-auto">
          {table.getFilteredRowModel().rows.length} of {data.length} row(s)
        </div> */}
      </div>

      {/* Table */}
      <div className="rounded-md border overflow-x-auto w-full max-w-full" style={{ WebkitOverflowScrolling: 'touch' }}>
        <div style={{ minWidth: 900 }}>
          <Table className="min-w-full table-fixed">
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => {
                    // Calcular ancho mínimo dinámico basado en el texto del header
                    const headerText = typeof header.column.columnDef.header === "string"
                      ? header.column.columnDef.header
                      : "";
                    const minColWidth = getMinColWidth(headerText);
                    return (
                      <TableHead
                        key={header.id}
                        style={{ width: header.getSize(), minWidth: minColWidth, position: 'relative' }}
                        className={header.column.getCanSort() ? "cursor-pointer select-none group" : undefined}
                        onClick={e => {
                          // Ignora sort si el filtro estuvo activo en los últimos 250ms
                          if (typeof window !== 'undefined') {
                            const last = (window as Window & { __datatableFilterDialogLastActive?: number }).__datatableFilterDialogLastActive;
                            if (last && Date.now() - last < 250) return;
                          }
                          // Don't sort if the click was on the resizer or a child of the resizer
                          let el = e.target as HTMLElement | null;
                          // Prevent sort if click is from filter popover or trigger
                          if ((e.target as HTMLElement)?.closest('.filter-trigger, .filter-popover')) return;
                          while (el) {
                            if (el.classList?.contains('resize-grip')) return;
                            el = el.parentElement;
                          }
                          header.column.getToggleSortingHandler()?.(e);
                        }}
                      >
                        <div className="flex items-center gap-2 w-full min-w-0">
                          {/* Header + filtro + sort icon en una sola línea */}
                          <span className="flex items-center gap-1 min-w-0 truncate">
                            {typeof header.column.columnDef.header === "string"
                              ? <span className="truncate font-medium">{header.column.columnDef.header}</span>
                              : flexRender(header.column.columnDef.header, header.getContext())}
                            {header.column.columnDef.enableColumnFilter !== false && (
                              <ColumnFilterDialog
                                type={(() => {
                                  // Detectar si es columna JSON por filterFn
                                  if (String(header.column.columnDef.filterFn) === 'jsonSmart') return "json";
                                  return (header.column.columnDef.meta?.type as "number" | "string" | "date" | "boolean" | "array" | "json" | "select") || "string";
                                })()}
                                columnId={header.column.id}
                                currentFilter={(() => {
                                  const f = columnFilters.find(f => f.id === header.column.id);
                                  if (!f) return undefined;
                                  // Pasar operator si existe
                                  const op = (f as { operator?: "eq" | "gt" | "lt" | "between" | "contains" }).operator;
                                  return { id: f.id, value: f.value as string | number | boolean | null, operator: op };
                                })()}
                                onApply={(filterValue) => {
                                  if (typeof window !== 'undefined' && window.event) {
                                    window.event.stopPropagation();
                                  }
                                  setColumnFilters((prev) => {
                                    const others = prev.filter(f => f.id !== header.column.id);
                                    return filterValue.value == null || filterValue.value === ""
                                      ? others
                                      : [...others, filterValue];
                                  });
                                }}
                                onReset={() => {
                                  setColumnFilters((prev) => prev.filter(f => f.id !== header.column.id));
                                }}
                                triggerProps={{
                                  onClick: (e: React.MouseEvent) => {
                                    e.stopPropagation();
                                  }
                                }}
                                meta={header.column.columnDef.meta}
                              />
                            )}
                            {header.column.getCanSort() && (
                              header.column.getIsSorted() === "asc" ? <span className="ml-1">▲</span> :
                              header.column.getIsSorted() === "desc" ? <span className="ml-1">▼</span> :
                              <span className="ml-1 opacity-30">⇅</span>
                            )}
                          </span>
                          {/* Resizer sigue a la derecha */}
                          {header.column.getCanResize() && (
                            <div
                              onMouseDown={e => { e.stopPropagation(); header.getResizeHandler()(e); }}
                              onTouchStart={e => { e.stopPropagation(); header.getResizeHandler()(e); }}
                              className={`resize-grip absolute right-0 top-0 h-full w-3 z-20 flex items-center justify-center group-hover:bg-accent/20 ${header.column.getIsResizing() ? "bg-accent/40" : ""}`}
                              style={{ userSelect: 'none', cursor: 'col-resize' }}
                            >
                              <GripVertical size={14} strokeWidth={1.2} className="text-muted-foreground" />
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
                    data-state={row.getIsSelected() && "selected"}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id} className="truncate align-middle">
                        {/*
                          - pe-5: padding-end para aire
                          - truncate: tailwind para elipsis
                          - align-middle: mejor alineado vertical
                        */}
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={columns.length} className="h-24 text-center">
                    No results.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 h-5">
          <div className="text-sm text-muted-foreground ml-auto">
            {table.getFilteredRowModel().rows.length} of {data.length} row(s)
          </div>
          <Separator orientation="vertical" className="h-full bg-muted-foreground"/>
          <div className="text-sm text-muted-foreground">
            Page {table.getState().pagination.pageIndex + 1} of{" "}
            {table.getPageCount()}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Rows</span>
          <Select
            value={String(table.getState().pagination.pageSize)}
            onValueChange={v => table.setPageSize(Number(v))}
          >
            <SelectTrigger className="w-20 h-8 text-xs" aria-label="Rows per page">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {[20, 50, 100].map(size => (
                <SelectItem key={size} value={String(size)}>{size}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.setPageIndex(0)}
            disabled={!table.getCanPreviousPage()}
          >
            <ChevronsLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.setPageIndex(table.getPageCount() - 1)}
            disabled={!table.getCanNextPage()}
          >
            <ChevronsRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}