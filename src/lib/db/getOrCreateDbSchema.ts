import prisma from "@/lib/db/prisma"
import CreateDbSchema from "@/app/actions/project/database"

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function getOrCreateDbSchema(connectionId: string): Promise<any> {
	if (!connectionId) throw new Error("Missing connectionId")
	const connection = await prisma.dbConnection.findUnique({
		where: { id: connectionId },
	})
	if (!connection) throw new Error("Connection not found")
	let schema = connection.dbSchema
	if (!schema) {
		schema = await CreateDbSchema(connectionId)
	}
	return schema
}
