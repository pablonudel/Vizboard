import prisma from "@/lib/db/prisma";
import { GetTableData } from "@/app/actions/dashboard/getTableData";
import type { NextApiRequest, NextApiResponse } from "next";

interface IntegratedDatatableRequest {
  connectionIds: string[];
  table: string;
  filters?: Record<string, unknown>;
  limit?: number;
  offset?: number;
}

interface IntegratedDatatableRow {
  [key: string]: unknown;
  dbsource: string;
}

interface IntegratedDatatableResponse {
  columns: string[];
  rows: IntegratedDatatableRow[];
  total: number;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }
  try {
    const body = req.body as IntegratedDatatableRequest;
    const { connectionIds, table } = body;
    if (!connectionIds || !Array.isArray(connectionIds) || connectionIds.length < 2) {
      return res.status(400).json({ error: "Se requieren al menos dos conexiones." });
    }
    if (!table) {
      return res.status(400).json({ error: "Falta el nombre de la tabla." });
    }
    // Buscar conexiones y sus dbAccess
    const connections = await prisma.dbConnection.findMany({
      where: { id: { in: connectionIds } },
      select: { id: true, title: true, dbAccess: true }
    });
    // Consultar datos de cada conexión
    let allRows: IntegratedDatatableRow[] = [];
    let allColumnsSet = new Set<string>();
    for (const conn of connections) {
      const result = await GetTableData(conn.dbAccess, table);
      if (result && Array.isArray(result.data)) {
        // Agregar dbsource y acumular columnas
        const rowsWithSource = result.data.map((row: any) => {
          Object.keys(row).forEach(col => allColumnsSet.add(col));
          return { ...row, dbsource: conn.title || conn.id };
        });
        allRows = allRows.concat(rowsWithSource);
      }
    }
    // Unificar columnas (ordenar, poner dbsource al final)
    let allColumns = Array.from(allColumnsSet);
    allColumns = allColumns.filter(col => col !== "dbsource");
    allColumns.push("dbsource");
    const response: IntegratedDatatableResponse = {
      columns: allColumns,
      rows: allRows,
      total: allRows.length,
    };
    return res.status(200).json(response);
  } catch (error) {
    console.error("Error en integrated-datatable:", error);
    return res.status(400).json({ error: "Error procesando la solicitud" });
  }
}
