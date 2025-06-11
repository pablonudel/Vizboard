import type { CellContext, ColumnDef } from "@tanstack/react-table";

function mapDbTypeToColumnType(type: unknown) {
  const t = typeof type === "string" ? type : "string";
  switch (t.toLowerCase()) {
    case "int":
    case "integer":
    case "float":
    case "double":
    case "number":
      return "number";
    case "date":
    case "datetime":
    case "timestamp":
      return "date";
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

export function getTableColumnsFromSchema(
  dbSchema: Record<string, unknown> | undefined,
  tableName: string,
  columnWidths: ColumnWidths = {},
  onResizeColumn?: (colName: string, newWidth: number) => void
): ColumnDef<unknown, unknown>[] {
  const table = dbSchema?.[tableName] as { columns?: unknown } | undefined;
  const columnsArr = Array.isArray(table?.columns) ? (table?.columns as Array<Record<string, unknown>>) : [];
  return columnsArr.map((col) => {
    const name = typeof col.name === 'string' ? col.name : '';
    const dataType = typeof col.dataType === 'string' ? col.dataType : '';
    const columnType = mapDbTypeToColumnType(dataType);

    let cell: (info: CellContext<unknown, unknown>) => React.ReactNode;
    if (columnType === "date") {
      cell = (info) => {
        const value = info.getValue();
        if (!value) return "";
        const date = new Date(value as string);
        return isNaN(date.getTime()) ? String(value) : date.toLocaleDateString();
      };
    } else if (columnType === "boolean") {
      cell = (info) => {
        const value = info.getValue();
        return value === true ? "✔️" : value === false ? "✖️" : "";
      };
    } else if (columnType === "number") {
      cell = (info) => {
        const value = info.getValue();
        return typeof value === "number" ? value : Number(value);
      };
    } else if (columnType === "string") {
      cell = (info) => {
        const value = info.getValue();
        // Usar el ancho real de la columna desde info.column.getSize()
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
    // Forzar minSize dinámico según el largo del header
    const minSize = Math.max(48, header.length * 10 + 24); // 10px por letra + padding

    return {
      accessorKey: name,
      header,
      cell,
      size: columnWidths[name] || 180,
      minSize,
      enableResizing: true,
      ...columnOverrides[name],
    };
  });
}