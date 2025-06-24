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
      // El schema puede ser un objeto { [tableName]: { columns: [...] } }
      tablesByConn[id] = {};
      for (const tableName in schema) {
        tablesByConn[id][tableName] = (schema[tableName]?.columns || []).map((col: any) => ({ name: col.name, type: col.type || col.dataType }));
      }
    }
    // Encontrar tablas presentes en todas las conexiones
    const allTableNames = schemas.map(({ schema }) => Object.keys(schema));
    const commonTables = allTableNames.reduce((a, b) => a.filter(x => b.includes(x)));
    // Filtrar solo las que tienen columnas idénticas (nombre y tipo)
    const compatibleTables: string[] = [];
    const details: Record<string, { columns: TableColumn[] }> = {};
    for (const table of commonTables) {
      // Tomar columnas de la primera conexión como referencia
      const refCols = JSON.stringify(tablesByConn[connectionIds[0]][table]);
      const allMatch = connectionIds.every(id => JSON.stringify(tablesByConn[id][table]) === refCols);
      if (allMatch) {
        compatibleTables.push(table);
        details[table] = { columns: tablesByConn[connectionIds[0]][table] };
      }
    }
    const response: CompatibleTablesResponse = { compatibleTables, details };
    return NextResponse.json(response);
  } catch (error) {
    return NextResponse.json({ error: "Error procesando la solicitud" }, { status: 400 });
  }
}
