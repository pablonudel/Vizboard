import { Client, ClientConfig } from "pg";

export async function withPgConnection<T>(
  dbConfig: ClientConfig,
  fn: (client: Client) => Promise<T>
): Promise<{ result?: T; error?: unknown }> {
  const isLocal = process.env.NODE_ENV === "development";
  const config: ClientConfig = {
    ...dbConfig,
    ...(isLocal ? {} : { ssl: { rejectUnauthorized: false } })
  };
  const client = new Client(config);
  try {
    await client.connect();
    const result = await fn(client);
    return { result };
  } catch (err) {
    // console.error("PG CONNECTION ERROR:", err);
    return { error: err };
  } finally {
    await client.end();
  }
}