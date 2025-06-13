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
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, GripVertical, SlidersHorizontal } from "lucide-react"
import { useState } from "react"
import { ColumnFilterPopover } from "./ColumnFilterPopover"
import { numberCustomFilterFn } from "./datatableColumns"

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
  searchPlaceholder?: string
}

// Utilidad para calcular el ancho mínimo de columna
function getMinColWidth(headerText: string) {
  return Math.max(96, headerText.length * 10 + 24 + 20 + 12 + 24);
}

export function DataTable<TData, TValue>({
  columns,
  data,
  searchPlaceholder = "Filter...",
  tableKey
}: DataTableProps<TData, TValue> & { tableKey?: string }) {
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [globalFilter, setGlobalFilter] = useState("")
  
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
    filterFns: {
      numberCustom: numberCustomFilterFn,
    },
    state: {
      sorting,
      columnFilters,
      globalFilter,
    },
    initialState: {
      pagination: {
        pageSize: 20, // Cambia el valor por defecto a 20
      },
    },
    enableSorting: true,
    enableColumnResizing: true,
    columnResizeMode: "onChange",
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
              <DropdownMenuCheckboxItem
                key={column.id}
                className="capitalize"
                checked={column.getIsVisible()}
                onCheckedChange={() => column.toggleVisibility()}
              >
                {column.columnDef.header as string}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <div className="text-sm text-muted-foreground ml-auto">
          {table.getFilteredRowModel().rows.length} of {data.length} row(s)
        </div>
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
                          // No sort si el click fue en el resizer o un hijo del resizer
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
                            <ColumnFilterPopover
                              type={header.column.columnDef.meta?.type as "number" | "string" | "date" | "boolean"}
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
                                  if (
                                    filterValue == null ||
                                    filterValue.value === undefined ||
                                    filterValue.value === "" ||
                                    (Array.isArray(filterValue.value) && filterValue.value.length === 0)
                                  ) {
                                    return others;
                                  }
                                  // Only number columns use operator, others just use value
                                  if (header.column.columnDef.meta?.type === "number") {
                                    return [
                                      ...others,
                                      {
                                        id: header.column.id,
                                        value: filterValue.value,
                                        operator: filterValue.operator,
                                      },
                                    ];
                                  } else {
                                    return [
                                      ...others,
                                      {
                                        id: header.column.id,
                                        value: filterValue.value,
                                      },
                                    ];
                                  }
                                });
                              }}
                              onReset={() => {
                                if (typeof window !== 'undefined' && window.event) {
                                  window.event.stopPropagation();
                                }
                                setColumnFilters((prev) => prev.filter(f => f.id !== header.column.id));
                              }}
                              triggerProps={{
                                onClick: (e: React.MouseEvent) => {
                                  e.stopPropagation();
                                }
                              }}
                            />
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
                      <TableCell key={cell.id} className="max-w-xs truncate align-middle">
                        {/*
                          - pe-5: padding-end para aire
                          - max-w-xs: ancho máximo razonable (puedes ajustar a sm/md/lg)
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
        <div className="text-sm text-muted-foreground">
          Page {table.getState().pagination.pageIndex + 1} of{" "}
          {table.getPageCount()}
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