import { NextRequest, NextResponse } from "next/server";
import { getOrCreateDbSchema } from "@/lib/db/getOrCreateDbSchema";

// Request: { connectionIds: string[] }
// Response: { compatibleTables: string[], details: { [table: string]: { columns: { name: string, type: string }[] } } }

interface CompatibleTablesRequest {
  connectionIds: string[];
}

interface TableColumn {
  name: string;
  type: string;
}

interface CompatibleTablesResponse {
  compatibleTables: string[];
  details: Record<string, { columns: TableColumn[] }>;
}

export async function POST(req: NextRequest) {
  try {
    const { connectionIds } = (await req.json()) as CompatibleTablesRequest;
    if (!connectionIds || !Array.isArray(connectionIds) || connectionIds.length < 2) {
      return NextResponse.json({ error: "Se requieren al menos dos conexiones." }, { status: 400 });
    }
    // Obtener esquemas de todas las conexiones
    const schemas = await Promise.all(
      connectionIds.map(async (id) => ({ id, schema: await getOrCreateDbSchema(id) }))
    );
    // Mapear tablas por conexión
    const tablesByConn: Record<string, Record<string, TableColumn[]>> = {};
    for (const { id, schema } of schemas) {
      tablesByConn[id] = {};
      for (const tableName in schema) {
        tablesByConn[id][tableName] = (schema[tableName]?.columns || []).map((col: any) => ({ name: col.name, type: col.type || col.dataType }));
      }
    }
    // Encontrar tablas presentes en todas las conexiones
    const allTableNames = Object.values(tablesByConn).map(conn => Object.keys(conn));
    const candidateTables = allTableNames.reduce((a, b) => a.filter(t => b.includes(t)));

    // Filtrar solo las tablas que tienen las mismas columnas y tipos en todas las conexiones (sin importar el orden)
    const compatibleTables: string[] = [];
    const details: CompatibleTablesResponse["details"] = {};
    function normalizeColumns(cols: TableColumn[]): string {
      return JSON.stringify(
        [...cols].sort((a, b) => a.name.localeCompare(b.name)).map(col => ({ name: col.name, type: col.type }))
      );
    }
    for (const table of candidateTables) {
      const refColumnsNorm = normalizeColumns(tablesByConn[connectionIds[0]][table]);
      let allMatch = true;
      for (const connId of connectionIds) {
        const colsNorm = normalizeColumns(tablesByConn[connId][table]);
        if (colsNorm !== refColumnsNorm) {
          allMatch = false;
          break;
        }
      }
      if (allMatch) {
        compatibleTables.push(table);
        details[table] = { columns: tablesByConn[connectionIds[0]][table] };
      }
    }
    return NextResponse.json({ compatibleTables, details });
  } catch (error) {
    return NextResponse.json({ error: "Error al obtener tablas compatibles" }, { status: 500 });
  }
}
