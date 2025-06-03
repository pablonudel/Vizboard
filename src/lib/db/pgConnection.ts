import { Client, ClientConfig } from "pg";

export async function withPgConnection<T>(
  dbConfig: ClientConfig,
  fn: (client: Client) => Promise<T>
): Promise<T> {
  const isLocal = process.env.NODE_ENV === "development";
  const config: ClientConfig = {
    ...dbConfig,
    ...(isLocal ? {} : { ssl: { rejectUnauthorized: false } })
  };
  const client = new Client(config);
  try {
    await client.connect();
    return await fn(client);
  } catch (err) {
    console.error("PG CONNECTION ERROR:", err);
    throw err;
  } finally {
    await client.end();
  }
}