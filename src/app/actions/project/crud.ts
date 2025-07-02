"use server";

import { auth } from "@/lib/auth/auth";
import { decrypt, encrypt } from "@/lib/crypto/crypto";
import prisma from "@/lib/db/prisma";
import {
  ProjectDeleteSchema,
  ProjectUpdateSchema,
  validateProject,
  validateProjectDraft,
  type ProjectCreateData,
  type ProjectCreateDraftData
} from "@/lib/projects/schemas";
import { revalidatePath } from "next/cache";
import CreateDbSchema from "./database";
import { validateConnectionsQuietly } from "./validation";

//Creates a new project with connections
export async function createProjectWithConnections(input: (ProjectCreateData | ProjectCreateDraftData) & { userId: string }) {
  // Determine if it's a creation or draft based on connections
  const hasConnections = input.connections && input.connections.length > 0;
  
  // Validate with appropriate schema
  const validationResult = hasConnections 
    ? validateProject(input)
    : validateProjectDraft(input);

  if (!validationResult.success) {
    return { success: false, error: validationResult.error };
  }

  const validatedData = validationResult.data;

  // Create the project and connections in a transaction
  try {
    const project = await prisma.$transaction(async (tx) => {
      const createdProject = await tx.project.create({
        data: {
          title: validatedData.title,
          description: validatedData.description,
          isPublic: validatedData.isPublic ?? false,
          userId: input.userId,
        },
      });

      // Save each connection associated with the project (if any)
      const connections = validatedData.connections || [];
      for (const conn of connections) {
        const encryptedAccess = encrypt(
          JSON.stringify({
            host: conn.host,
            port: conn.port,
            database: conn.database,
            user: conn.user,
            password: conn.password,
          })
        );

        await tx.dbConnection.create({
          data: {
            projectId: createdProject.id,
            title: conn.title,
            dbAccess: encryptedAccess,
            // dbSchema and lastIntrospectionAt can be null for now
          },
        });
      }

      return createdProject;
    });

    // Validate connections silently after creation (only if there are connections)
    let validationResult = null;
    const connections = validatedData.connections || [];
    if (connections.length > 0) {
      try {
        validationResult = await validateConnectionsQuietly(project.id, input.userId);
        
        // AUTO-INTROSPECTION: Introspect schemas for valid connections
        if (validationResult?.success && validationResult?.connectionStatuses) {
          const validConnections = validationResult.connectionStatuses.filter(conn => conn.isValid);
          
          if (validConnections.length > 0) {
            console.log(`Auto-introspecting ${validConnections.length} valid connections for project ${project.id}`);
            
            // Introspect each valid connection in parallel
            const introspectionPromises = validConnections.map(async (connStatus) => {
              try {
                await CreateDbSchema(connStatus.id);
                console.log(`Schema introspected for connection ${connStatus.id}`);
                return { connectionId: connStatus.id, success: true };
              } catch (error) {
                console.warn(`Failed to introspect schema for connection ${connStatus.id}:`, error);
                return { connectionId: connStatus.id, success: false, error: error instanceof Error ? error.message : 'Unknown error' };
              }
            });
            
            const introspectionResults = await Promise.allSettled(introspectionPromises);
            const successfulIntrospections = introspectionResults
              .filter(result => result.status === 'fulfilled' && result.value.success)
              .length;
            
            console.log(`Auto-introspection completed: ${successfulIntrospections}/${validConnections.length} successful`);
          }
        }
      } catch (error) {
        console.error("Error validating connections after creation:", error);
      }
    }

    return { 
      success: true, 
      projectId: project.id,
      validationResult 
    };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "Unknown error" };
  } finally {
    // Revalidate the projects page to refresh the list
    revalidatePath("/projects");
  }
}

//Update an existing project
export interface UpdateProjectData {
  id: string;
  title?: string;
  description?: string;
  isPublic?: boolean;
  connections?: Array<{
    id?: string;
    title: string;
    host: string;
    port: number;
    database: string;
    user: string;
    password: string;
    isExisting?: boolean;
  }>;
}

export async function updateProject(data: UpdateProjectData) {
  try {
    // Validate input data
    const projectValidation = ProjectUpdateSchema.safeParse({
      id: data.id,
      title: data.title,
      description: data.description,
      isPublic: data.isPublic,
    });

    if (!projectValidation.success) {
      return { 
        success: false, 
        error: "Invalid project data: " + projectValidation.error.message 
      };
    }

    const session = await auth();
    
    if (!session?.user?.id) {
      return { 
        success: false, 
        error: "Authentication required" 
      };
    }

    // Verify project ownership
    const project = await prisma.project.findUnique({
      where: { id: data.id },
      select: { userId: true }
    });

    if (!project) {
      return { 
        success: false, 
        error: "Project not found" 
      };
    }

    if (project.userId !== session.user.id) {
      return { 
        success: false, 
        error: "Unauthorized: You can only update your own projects" 
      };
    }

    // Update project and connections in a transaction
    await prisma.$transaction(async (tx) => {
      // Update project (initially, do not touch isPublic/idPublic)
      await tx.project.update({
        where: { id: data.id },
        data: {
          title: data.title,
          description: data.description,
          isPublic: data.isPublic,
        },
      });

      // Update connections if provided
      if (data.connections) {
        // Get existing connections WITH their original IDs
        const existingConnections = await tx.dbConnection.findMany({
          where: { projectId: data.id },
          select: { id: true, title: true, dbAccess: true }
        });

        // Map for quick lookup
        const existingConnectionsMap = new Map(
          existingConnections.map(conn => [conn.id, conn])
        );

        // new connection IDs to keep track of which ones are new
        const newConnectionIds = data.connections.map(conn => conn.id).filter(Boolean);

        // Delete connections that are not in the new list
        await tx.dbConnection.deleteMany({
          where: {
            projectId: data.id,
            // Only delete those not in the new list
            NOT: { id: { in: newConnectionIds } }
          }
        });

        // Upsert connections
        for (const conn of data.connections) {
          let finalPassword = conn.password;

          // If "KEEP_CURRENT_PASSWORD", find by ID
          if (conn.password === "KEEP_CURRENT_PASSWORD") {
            let existingConnection = null;
            if (conn.id && existingConnectionsMap.has(conn.id)) {
              existingConnection = existingConnectionsMap.get(conn.id);
            } else {
              existingConnection = existingConnections.find(
                existing => existing.title === conn.title
              );
            }
            if (existingConnection) {
              const existingDbAccess = decrypt(existingConnection.dbAccess as string);
              const existingConfig = JSON.parse(existingDbAccess);
              finalPassword = existingConfig.password;
            } else {
              throw new Error(`Cannot keep password: connection "${conn.title}" not found`);
            }
          }

          const encryptedAccess = encrypt(
            JSON.stringify({
              host: conn.host,
              port: conn.port,
              database: conn.database,
              user: conn.user,
              password: finalPassword,
            })
          );

          if (conn.id && existingConnectionsMap.has(conn.id)) {
            // Update existing connection
            await tx.dbConnection.update({
              where: { id: conn.id },
              data: {
                title: conn.title,
                dbAccess: encryptedAccess,
              },
            });
          } else {
            // Create new connection
            await tx.dbConnection.create({
              data: {
                projectId: data.id,
                title: conn.title,
                dbAccess: encryptedAccess,
              },
            });
          }
        }
      }

      // --- Consistency: If project has no valid connections, force isPublic=false and idPublic=null ---
      // Count valid connections after update
      const updatedConnections = await tx.dbConnection.findMany({
        where: { projectId: data.id },
        select: { isValid: true }
      });
      const validConnections = updatedConnections.filter(conn => conn.isValid === true).length;
      if (validConnections === 0) {
        await tx.project.update({
          where: { id: data.id },
          data: { isPublic: false, idPublic: null },
        });
      }
    });

    // Revalidate paths
    revalidatePath("/projects");
    revalidatePath(`/projects/${data.id}`);

    // Always validate connections after update to ensure badge is up to date
    let validationResult = null;
    try {
      validationResult = await validateConnectionsQuietly(data.id, session.user.id);
      
      // AUTO-INTROSPECTION: Introspect schemas for valid connections after update
      if (validationResult?.success && validationResult?.connectionStatuses) {
        const validConnections = validationResult.connectionStatuses.filter(conn => conn.isValid);
        
        if (validConnections.length > 0) {
          console.log(`Auto-introspecting ${validConnections.length} valid connections for updated project ${data.id}`);
          
          // Introspect each valid connection in parallel
          const introspectionPromises = validConnections.map(async (connStatus) => {
            try {
              await CreateDbSchema(connStatus.id);
              console.log(`Schema introspected for connection ${connStatus.id}`);
              return { connectionId: connStatus.id, success: true };
            } catch (error) {
              console.warn(`Failed to introspect schema for connection ${connStatus.id}:`, error);
              return { connectionId: connStatus.id, success: false, error: error instanceof Error ? error.message : 'Unknown error' };
            }
          });
          
          const introspectionResults = await Promise.allSettled(introspectionPromises);
          const successfulIntrospections = introspectionResults
            .filter(result => result.status === 'fulfilled' && result.value.success)
            .length;
          
          console.log(`Auto-introspection completed for update: ${successfulIntrospections}/${validConnections.length} successful`);
        }
      }
    } catch (error) {
      console.error("Error validating connections after update:", error);
    }

    return { 
      success: true,
      validationResult 
    };
  } catch (error) {
    console.error("Error updating project:", error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : "Failed to update project" 
    };
  } finally {
    // Revalidate the projects page to refresh the list
    revalidatePath("/projects");
  }
}

// Deletes a project and all its related connections
export async function deleteProject(projectId: string, userId: string) {
  // Validate input
  const validation = ProjectDeleteSchema.safeParse({ id: projectId });
  if (!validation.success) {
    return { 
      success: false, 
      error: "Invalid project ID: " + validation.error.message 
    };
  }

  try {
    // Verify that the project exists and belongs to the user
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      select: { 
        id: true, 
        title: true, 
        userId: true 
      }
    });

    if (!project) {
      return { 
        success: false, 
        error: "Project not found" 
      };
    }

    if (project.userId !== userId) {
      return { 
        success: false, 
        error: "Unauthorized: You can only delete your own projects" 
      };
    }

    // Cascade Delete
    await prisma.$transaction(async (tx) => {
      // delete widgets first
      await tx.widget.deleteMany({
        where: { projectId: projectId }
      });

      // delete connections
      await tx.dbConnection.deleteMany({
        where: { projectId: projectId }
      });

      // delete the project
      await tx.project.delete({
        where: { id: projectId }
      });
    });

    // Revalidate the project route
    revalidatePath("/projects");

    return { 
      success: true, 
      message: `Project "${project.title}" deleted successfully` 
    };

  } catch (error) {
    console.error("Error deleting project:", error);
    return { 
      success: false, 
      error: "Failed to delete project" 
    };
  }
}

//Get a project with all its connections (decrypted)
export async function getProjectWithConnections(projectId: string, userId: string) {
  // Validate input
  if (!projectId || typeof projectId !== 'string') {
    return { 
      success: false, 
      error: "Valid project ID is required" 
    };
  }

  try {
    const project = await prisma.project.findFirst({
      where: { 
        id: projectId,
        userId: userId 
      },
      include: {
        dbconnections: {
          select: {
            id: true,
            title: true,
            projectId: true,
            dbAccess: true,
            dbSchema: true,
            isValid: true,
            validationError: true,
            lastIntrospectionAt: true,
            createdAt: true,
            updatedAt: true,
          }
        }
      }
    });

    if (!project) {
      return { 
        success: false, 
        error: "Project not found or you don't have permission to access it" 
      };
    }

    // Decrypt the connections and transform to the expected format for the form
    const databases = project.dbconnections.map(conn => {
      try {
        if (!conn.dbAccess || typeof conn.dbAccess !== 'string') {
          throw new Error('Invalid dbAccess data');
        }
        const decryptedAccess = JSON.parse(decrypt(conn.dbAccess));
        return {
          id: conn.id,
          title: conn.title,
          host: decryptedAccess.host,
          port: decryptedAccess.port,
          database: decryptedAccess.database,
          user: decryptedAccess.user,
          password: "", // Always empty for security
          isExisting: true,
          status: conn.isValid === true ? "valid" : 
                  conn.isValid === false ? "invalid" : 
                  "pending" // null = not validated yet
        };
      } catch (error) {
        console.error(`Error decrypting connection ${conn.id}:`, error);
        return {
          id: conn.id,
          title: conn.title,
          host: "",
          port: 5432,
          database: "",
          user: "",
          password: "",
          isExisting: true,
          status: "invalid"
        };
      }
    });

    return { 
      success: true, 
      data: {
        id: project.id,
        title: project.title,
        description: project.description,
        isPublic: project.isPublic,
        orderedWidgetIds: project.orderedWidgetIds,
        idPublic: project.idPublic ?? null,
        databases
      }
    };
  } catch (error) {
    console.error("Error fetching project with connections:", error);
    return { 
      success: false, 
      error: "Failed to fetch project" 
    };
  }
}

//Gets all projects for a user
export async function getUserProjects(userId: string) {
  // Validate input
  if (!userId || typeof userId !== 'string') {
    return { 
      success: false, 
      error: "Valid user ID is required" 
    };
  }

  try {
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
            dbSchema: true,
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
      totalConnections: project.dbconnections.length,
      validConnections: project.dbconnections.filter(conn => conn.isValid === true).length,
      hasValidatedConnections: project.dbconnections.some(conn => conn.isValid !== null),
      lastValidationDate: project.dbconnections
        .filter(conn => conn.lastIntrospectionAt)
        .sort((a, b) => new Date(b.lastIntrospectionAt!).getTime() - new Date(a.lastIntrospectionAt!).getTime())[0]?.lastIntrospectionAt || undefined,
      // Schema-related statistics
      totalSchemas: project.dbconnections.filter(conn => conn.isValid === true).length,
      validSchemas: project.dbconnections.filter(conn => conn.isValid === true && conn.dbSchema !== null && conn.lastIntrospectionAt !== null).length,
      hasIntrospectedSchemas: project.dbconnections.some(conn => conn.dbSchema !== null && conn.lastIntrospectionAt !== null),
      lastSchemaIntrospectionAt: project.dbconnections
        .filter(conn => conn.lastIntrospectionAt && conn.dbSchema !== null)
        .sort((a, b) => new Date(b.lastIntrospectionAt!).getTime() - new Date(a.lastIntrospectionAt!).getTime())[0]?.lastIntrospectionAt || undefined,
      // Widget-related fields
      widgetCount: project.widgets.length,
    }));

    return { 
      success: true, 
      data: projectsWithStats 
    };
  } catch (error) {
    console.error("Error fetching user projects:", error);
    return { 
      success: false, 
      error: "Failed to fetch projects" 
    };
  }
}

//Regenerates database schemas for all valid connections in a project
export async function regenerateProjectSchemas(projectId: string, userId: string) {
  if (!projectId || typeof projectId !== 'string') {
    return { 
      success: false, 
      error: "Valid project ID is required" 
    };
  }

  if (!userId || typeof userId !== 'string') {
    return { 
      success: false, 
      error: "Valid user ID is required" 
    };
  }

  try {
    // First, verify the project belongs to the user
    const project = await prisma.project.findFirst({
      where: { 
        id: projectId, 
        userId 
      },
      include: {
        dbconnections: {
          where: {
            isValid: true,
          },
          select: {
            id: true,
            title: true,
            isValid: true,
          }
        }
      }
    });

    if (!project) {
      return { 
        success: false, 
        error: "Project not found or unauthorized" 
      };
    }

    if (project.dbconnections.length === 0) {
      return { 
        success: false, 
        error: "No valid database connections found for schema regeneration" 
      };
    }

    // Regenerate schemas for all valid connections
    const results = [];
    for (const connection of project.dbconnections) {
      try {
        const result = await CreateDbSchema(connection.id);
        results.push({
          connectionId: connection.id,
          connectionTitle: connection.title,
          success: result.success,
          error: result.error
        });
      } catch (error) {
        results.push({
          connectionId: connection.id,
          connectionTitle: connection.title,
          success: false,
          error: error instanceof Error ? error.message : "Unknown error"
        });
      }
    }

    const successfulCount = results.filter(r => r.success).length;
    const totalCount = results.length;

    return { 
      success: true, 
      data: {
        totalConnections: totalCount,
        successfulRegeneration: successfulCount,
        failedRegeneration: totalCount - successfulCount,
        details: results
      }
    };
  } catch (error) {
    console.error("Error regenerating project schemas:", error);
    return { 
      success: false, 
      error: "Failed to regenerate schemas" 
    };
  }
}
