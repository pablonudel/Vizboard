import prisma from "@/lib/db/prisma";
import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { userId } = req.query;
  if (!userId || typeof userId !== "string") {
    return res.status(400).json({ projects: [], error: "Missing userId" });
  }
  try {
    // Query projects directly from the database
    const projects = await prisma.project.findMany({
      where: { userId },
      include: {
        dbconnections: {
          select: {
            id: true,
            title: true,
            isValid: true,
            validationError: true,
            lastIntrospectionAt: true,
            dbSchema: true, // Include schema data to check if introspection was successful
          }
        },
        widgets: {
          select: {
            id: true,
          }
        }
      },
      orderBy: { updatedAt: 'desc' }
    });

    // Calculate statistics for each project
    const projectsWithStats = projects.map(project => ({
      ...project,
      isPublic: project.isPublic ?? false,
      idPublic: project.idPublic ?? null,
      databases: project.dbconnections.map(conn => conn.title), // Add database names for search
      totalConnections: project.dbconnections.length,
      validConnections: project.dbconnections.filter(conn => conn.isValid === true).length,
      hasValidatedConnections: project.dbconnections.some(conn => conn.isValid !== null),
      lastValidationDate: project.dbconnections
        .filter(conn => conn.lastIntrospectionAt)
        .sort((a, b) => new Date(b.lastIntrospectionAt!).getTime() - new Date(a.lastIntrospectionAt!).getTime())[0]?.lastIntrospectionAt || undefined,
      // Schema-related statistics
      totalSchemas: project.dbconnections.filter(conn => conn.isValid === true).length, // Only count valid connections as potential schemas
      validSchemas: project.dbconnections.filter(conn => conn.isValid === true && conn.dbSchema !== null && conn.lastIntrospectionAt !== null).length,
      hasIntrospectedSchemas: project.dbconnections.some(conn => conn.dbSchema !== null && conn.lastIntrospectionAt !== null),
      lastSchemaIntrospectionAt: project.dbconnections
        .filter(conn => conn.lastIntrospectionAt && conn.dbSchema !== null)
        .sort((a, b) => new Date(b.lastIntrospectionAt!).getTime() - new Date(a.lastIntrospectionAt!).getTime())[0]?.lastIntrospectionAt || undefined,
      // Widget-related fields
      widgetCount: project.widgets.length,
    }));

    res.status(200).json({ projects: projectsWithStats });
  } catch (dbError) {
    console.error("Database error:", dbError);
    res.status(500).json({ projects: [], error: "Error fetching projects" });
  }
}