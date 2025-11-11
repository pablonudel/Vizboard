import knex, { Knex } from "knex"
import { ClientConfig } from "pg"
import { decryptDbConfig } from "./decryptDbConfig"

export async function withKnexConnection<T>(
	encryptedDbAccess: unknown,
	fn: (knexInstance: Knex) => Promise<T>
): Promise<{ result?: T; error?: unknown }> {
	let dbConfig: ClientConfig

	try {
		dbConfig = decryptDbConfig(encryptedDbAccess)
	} catch (error) {
		return { error: error }
	}

	const isLocalhost =
		dbConfig.host === "localhost" ||
		dbConfig.host === "127.0.0.1" ||
		dbConfig.host === "::1"

	const knexConfig: Knex.Config = {
		client: "pg",
		connection: {
			host: dbConfig.host,
			port: dbConfig.port,
			user: dbConfig.user,
			password: dbConfig.password,
			database: dbConfig.database,
			...(isLocalhost ? {} : { ssl: { rejectUnauthorized: false } }),
		},
		pool: {
			min: 2,
			max: 10,
		},
	}

	const knexInstance = knex(knexConfig)

	try {
		const result = await fn(knexInstance)
		return { result }
	} catch (err) {
		console.error("KNEX CONNECTION ERROR:", err)
		return { error: err }
	} finally {
		await knexInstance.destroy()
	}
}
