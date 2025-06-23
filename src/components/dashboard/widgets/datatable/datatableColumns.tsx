import type { CellContext, ColumnDef } from '@tanstack/react-table';
import React from 'react';

function mapDbTypeToColumnType(type: unknown) {
  const t = typeof type === "string" ? type.toLowerCase() : "string";
  if (
    t.includes("date") ||
    t.includes("time") ||
    t.includes("timestamp")
  ) {
    return "date";
  }
  if (t.includes("array") || t.endsWith("[]")) return "array";
  // Detectar tipos JSON/object
  if (t === "json" || t === "jsonb" || t === "object") {
    return "json";
  }
  switch (t) {
    case "int":
    case "integer":
    case "float":
    case "double":
    case "number":
      return "number";
    case "boolean":
      return "boolean";
    default:
      return "string";
  }
}

// Filtro robusto para JSON/object: siempre filtra por substring en el JSON.stringify o string plano
export const jsonSmartFilterFn = (
  row: { getValue: (colId: string) => unknown },
  columnId: string,
  filterValue: string | null
) => {
  const cellValue = row.getValue(columnId);
  if (cellValue == null || filterValue == null || filterValue === "") return true;
  
  let str = "";
  if (typeof cellValue === "string") {
    // If it's a string, try to parse as JSON, if it fails use plain string
    try {
      const parsed = JSON.parse(cellValue);
      str = JSON.stringify(parsed);
    } catch {
      str = cellValue;
    }
  } else {
    try {
      str = JSON.stringify(cellValue);
    } catch {
      str = String(cellValue);
    }
  }
  
  return str.toLowerCase().includes(String(filterValue).toLowerCase());
};

// Puedes definir overrides por nombre de columna si quieres
const columnOverrides: Record<string, Partial<ColumnDef<unknown, unknown>>> = {
  // Ejemplo:
  // email: { size: 220, enableSorting: true },
};

// Utilidad para calcular el ancho mínimo de columna (compartida con data-table.tsx)
function getMinColWidth(headerText: string) {
  return Math.max(96, headerText.length * 10 + 24 + 20 + 12 + 24);
}

// 1. Define the custom filter function outside the map
export const numberCustomFilterFn = (
  row: { getValue: (colId: string) => unknown },
  columnId: string,
  filterValue: { op: string; value: string | number | [number, number] } | null
) => {
  if (!filterValue || typeof filterValue !== "object" || !("op" in filterValue)) return true;
  const { op, value } = filterValue;
  const cellValue = row.getValue(columnId);
  // Always coerce cellValue to number if possible
  const numCell = typeof cellValue === "number" ? cellValue : Number(cellValue);
  // If cell is not a valid number, do not match
  if (typeof numCell !== "number" || isNaN(numCell)) return false;

  // Helper to coerce filter value(s) to number
  const toNum = (v: unknown) => (typeof v === "number" ? v : Number(v));

  switch (op) {
    case "eq":
      // Accept 0 and "0" as valid filter values
      if (value === "" || value === null || value === undefined) return true;
      return numCell === toNum(value);
    case "gt":
      if (value === "" || value === null || value === undefined) return true;
      return numCell > toNum(value);
    case "lt":
      if (value === "" || value === null || value === undefined) return true;
      return numCell < toNum(value);
    case "between":
      if (!Array.isArray(value) || value.length !== 2) return true;
      const min = toNum(value[0]);
      const max = toNum(value[1]);
      if (isNaN(min) || isNaN(max)) return true;
      return numCell >= min && numCell <= max;
    case "contains":
      // For contains, treat as substring match on stringified number
      return String(numCell).includes(String(value));
    default:
      return true;
  }
};

// 2. Define the custom filter function for array columns
export const arrayFilterFn = (
  row: { getValue: (colId: string) => unknown },
  columnId: string,
  filterValue: { values: string[]; mode: "any" | "all" } | null
) => {
  if (!filterValue || !Array.isArray(filterValue.values) || filterValue.values.length === 0) return true;
  const { values, mode } = filterValue;
  const cellValue = row.getValue(columnId);
  // Accept arrays or comma-separated strings
  let arr: string[] = [];
  if (Array.isArray(cellValue)) {
    arr = cellValue.map(String);
  } else if (typeof cellValue === "string") {
    // Try to parse as JSON array, fallback to comma split
    try {
      const parsed = JSON.parse(cellValue);
      if (Array.isArray(parsed)) arr = parsed.map(String);
      else arr = cellValue.split(",").map(s => s.trim());
    } catch {
      arr = cellValue.split(",").map(s => s.trim());
    }
  } else if (cellValue != null) {
    arr = [String(cellValue)];
  }
  if (arr.length === 0) return false;
  if (mode === "any") {
    return values.some(v => arr.includes(v));
  } else if (mode === "all") {
    return values.every(v => arr.includes(v));
  }
  return true;
};

// Filtro personalizado para fechas (rango inclusivo)
export const dateRangeFilterFn = (
  row: { getValue: (colId: string) => unknown },
  columnId: string,
  filterValue: string | null
) => {
  if (!filterValue) return true;
  // filterValue: "YYYY-MM-DD,YYYY-MM-DD" o "YYYY-MM-DD"
  const [from, to] = filterValue.split(",");
  if (!from) return true;
  const cellValue = row.getValue(columnId);
  if (!cellValue) return false;
  const rowDate = new Date(cellValue as string);
  if (isNaN(rowDate.getTime())) return false;
  const fromDate = new Date(from);
  fromDate.setHours(0,0,0,0);
  const toDate = to ? new Date(to) : fromDate;
  toDate.setHours(23,59,59,999);
  return rowDate >= fromDate && rowDate <= toDate;
};

export function getTableColumnsFromSchema(
  dbSchema: Record<string, unknown> | undefined,
  tableName: string,
  columnWidths: Record<string, number> = {}
): ColumnDef<unknown, unknown>[] {
  const table = dbSchema?.[tableName] as { columns?: unknown } | undefined;
  const columnsArr = Array.isArray(table?.columns) ? (table?.columns as Array<Record<string, unknown>>) : [];
  return columnsArr
    .map((col) => {
      const name = typeof col.name === 'string' ? col.name : '';
      const dataType = typeof col.dataType === 'string' ? col.dataType : '';
      const columnType = mapDbTypeToColumnType(dataType);

      const meta = { ...(columnOverrides[name]?.meta || {}) };
      let cell: (info: CellContext<unknown, unknown>) => React.ReactNode;
      
      if (columnType === "array") {
        cell = (info) => {
          const value = info.getValue();
          if (Array.isArray(value)) return value.join(", ");
          if (typeof value === "string") return value;
          return value == null ? "" : String(value);
        };
      } else if (columnType === "date") {
        cell = (info) => {
          const value = info.getValue();
          if (!value) return "";
          const date = new Date(value as string);
          if (isNaN(date.getTime())) return String(value);
          const formatted = date.toLocaleString(undefined, {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
          }).replace(',', '');
          const width = info.column?.getSize?.() || columnWidths[name] || 180;
          return (
            <span
              style={{
                display: "inline-block",
                width,
                maxWidth: width,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                verticalAlign: "bottom"
              }}
              title={formatted}
            >
              {formatted}
            </span>
            );
        };
      } else if (columnType === "json" || dataType.toLowerCase() === "json" || dataType.toLowerCase() === "object" || dataType.toLowerCase() === "jsonb") {
        // NUEVA ESTRATEGIA: Convertir JSON a string para usar filtro nativo de TanStack
        // El accessorFn convierte el valor JSON a string para que el filtro string funcione
        const accessorFn = (row: unknown) => {
          const r = row as Record<string, unknown>;
          const value = r[name];
          if (value == null) return "";
          if (typeof value === "string") {
            // If it's already a string, try to parse and re-stringify to normalize
            try {
              const parsed = JSON.parse(value);
              return JSON.stringify(parsed);
            } catch {
              return value; // If it's not valid JSON, use original string
            }
          }
          // If it's an object, convert to JSON string
          try {
            return JSON.stringify(value);
          } catch {
            return String(value);
          }
        };
        
        cell = (info) => {
          const value = info.getValue(); // Este será el string del accessorFn
          const str = typeof value === "string" ? value : String(value);
          const width = info.column?.getSize?.() || columnWidths[name] || 180;
          return (
            <span
              style={{
                display: "inline-block",
                width,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                verticalAlign: "bottom"
              }}
              title={str}
            >
              {str}
            </span>
          );
        };
        
        const colDef: ColumnDef<unknown, unknown> = {
          id: name,
          accessorFn, // Solo accessorFn, no accessorKey para evitar conflictos
          header: name.toUpperCase(),
          cell,
          size: columnWidths[name] || 180,
          minSize: getMinColWidth(name.toUpperCase()),
          enableResizing: true,
          // SIN filterFn personalizado - usar el filtro string por defecto de TanStack
          enableColumnFilter: true,
          meta: { ...meta, type: "string" }, // Tipo string para usar UI de string
          ...columnOverrides[name],
        };
        
        return colDef;
      } else if (columnType === "boolean") {
        cell = (info) => {
          const value = info.getValue();
          return value === true ? "True" : value === false ? "False" : "";
        };
      } else if (columnType === "number") {
        cell = (info) => {
          const value = info.getValue();
          return typeof value === "number" ? value : Number(value);
        };
        // El filtro se asigna en la lógica final
      } else if (columnType === "string") {
        cell = (info) => {
          const value = info.getValue();
          if (value && typeof value === "object" && !Array.isArray(value) && !(value instanceof Date)) {
            try {
              const str = JSON.stringify(value);
              const width = info.column?.getSize?.() || columnWidths[name] || 180;
              return (
                <span
                  style={{
                    display: "inline-block",
                    width,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                    verticalAlign: "bottom"
                  }}
                  title={str}
                >
                  {str}
                </span>
              );
            } catch {
              return String(value);
            }
          }
          const width = info.column?.getSize?.() || columnWidths[name] || 180;
          return (
            <span
              style={{
                display: "inline-block",
                width,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                verticalAlign: "bottom"
              }}
              title={value == null ? "" : String(value)}
            >
              {value == null ? "" : String(value)}
            </span>
          );
        };
      } else {
        cell = (info) => {
          const value = info.getValue();
          return value == null ? "" : String(value);
        };
      }

      // Header simple como string para que el dropdown de columns funcione
      const header = name.toUpperCase();
      // Forzar minSize dinámico según el largo del header, icono y resizer
      const minSize = getMinColWidth(header);

      // Solo crear colDef aquí si no es JSON/object/jsonb
      if ((dataType.toLowerCase() !== "json" && dataType.toLowerCase() !== "object" && dataType.toLowerCase() !== "jsonb")) {
        const colDef: ColumnDef<unknown, unknown> = {
          accessorKey: name, // solo accessorKey, nunca accessorFn
          header: name.toUpperCase(),
          cell,
          size: columnWidths[name] || 180,
          minSize,
          enableResizing: true,
          enableColumnFilter: true, // Habilitar filtro por defecto
          meta, // Meta inicial, se corregirá abajo según el tipo
          ...columnOverrides[name],
        };
        
        // Asignar filtro específico según el tipo
        if (columnType === "number") {
          colDef.filterFn = numberCustomFilterFn;
          colDef.meta = { ...colDef.meta, type: "number" };
        } else if (columnType === "array") {
          colDef.filterFn = arrayFilterFn;
          colDef.meta = { ...colDef.meta, type: "string" }; // Array se trata como string en TanStack
        } else if (columnType === "date") {
          colDef.filterFn = dateRangeFilterFn;
          colDef.meta = { ...colDef.meta, type: "date" };
        } else if (columnType === "boolean") {
          // Boolean usa el filtro por defecto, solo necesita el tipo correcto
          colDef.meta = { ...colDef.meta, type: "boolean" };
        } else {
          // String y otros tipos usan filtro por defecto
          colDef.meta = { ...colDef.meta, type: "string" };
        }
        
        return colDef;
      }
      // If it doesn't match, return null
      return null;
    })
    .filter(Boolean) as ColumnDef<unknown, unknown>[];
}