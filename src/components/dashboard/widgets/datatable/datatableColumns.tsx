import type { CellContext, ColumnDef } from "@tanstack/react-table";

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

// Puedes definir overrides por nombre de columna si quieres
const columnOverrides: Record<string, Partial<ColumnDef<unknown, unknown>>> = {
  // Ejemplo:
  // email: { size: 220, enableSorting: true },
};

type ColumnWidths = Record<string, number>;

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
  columnWidths: ColumnWidths = {}
): ColumnDef<unknown, unknown>[] {
  const table = dbSchema?.[tableName] as { columns?: unknown } | undefined;
  const columnsArr = Array.isArray(table?.columns) ? (table?.columns as Array<Record<string, unknown>>) : [];
  return columnsArr.map((col) => {
      const name = typeof col.name === 'string' ? col.name : '';
      const dataType = typeof col.dataType === 'string' ? col.dataType : '';
      const columnType = mapDbTypeToColumnType(dataType);

      let cell: (info: CellContext<unknown, unknown>) => React.ReactNode;
      let filterFn: ColumnDef<unknown, unknown>["filterFn"] | undefined = undefined;
      if (columnType === "array") {
        cell = (info) => {
          const value = info.getValue();
          if (Array.isArray(value)) return value.join(", ");
          if (typeof value === "string") return value;
          return value == null ? "" : String(value);
        };
        filterFn = arrayFilterFn;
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
        filterFn = dateRangeFilterFn;
      } else if (dataType.toLowerCase() === "json" || dataType.toLowerCase() === "object") {
        cell = (info) => {
          const value = info.getValue();
          if (value == null) return "";
          try {
            const str = JSON.stringify(value);
            const width = info.column?.getSize?.() || columnWidths[name] || 180;
            return (
              <span
                style={{
                  display: "inline-block",
                  width,
                  // maxWidth: width, // Eliminar maxWidth para permitir resize ilimitado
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
        };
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
        // Asignar la función directamente
        filterFn = numberCustomFilterFn;
      } else if (columnType === "string") {
        cell = (info) => {
          const value = info.getValue();
          // Si es un objeto plano, mostrar como JSON en una sola línea con elipsis
          if (value && typeof value === "object" && !Array.isArray(value) && !(value instanceof Date)) {
            try {
              const str = JSON.stringify(value);
              const width = info.column?.getSize?.() || columnWidths[name] || 180;
              return (
                <span
                  style={{
                    display: "inline-block",
                    width,
                    // maxWidth: width, // Eliminar maxWidth para permitir resize ilimitado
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
          // Usar el ancho real de la columna desde info.column.getSize()
          const width = info.column?.getSize?.() || columnWidths[name] || 180;
          return (
            <span
              style={{
                display: "inline-block",
                width,
                // maxWidth: width, // Eliminar maxWidth para permitir resize ilimitado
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

      // Only allow valid TanStack types for meta.type
      const metaType = ["string", "number", "boolean", "date"].includes(columnType)
        ? (columnType as "string" | "number" | "boolean" | "date")
        : "string";

      const colDef: ColumnDef<unknown, unknown> = {
        accessorKey: name,
        header: name.toUpperCase(),
        cell,
        size: columnWidths[name] || 180,
        minSize,
        enableResizing: true,
        meta: {
          type: metaType,
        },
        ...columnOverrides[name],
      };
      if (columnType === "number" || columnType === "array" || columnType === "date") {
        colDef.filterFn = filterFn;
      }
      // NO filterFn para otros tipos
      return colDef;
    });
}