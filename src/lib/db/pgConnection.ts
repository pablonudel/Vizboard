import { Client, ClientConfig } from "pg";

export async function withPgConnection<T>(
  dbConfig: ClientConfig,
  fn: (client: Client) => Promise<T>
): Promise<{ result?: T; error?: unknown }> {
  // Ajoute SSL uniquement si ce n'est pas une connexion locale
  const needsSSL =
    dbConfig.host &&
    !["localhost", "127.0.0.1", "::1"].includes(dbConfig.host);

  const config: ClientConfig = {
    ...dbConfig,
    ...(needsSSL ? { ssl: { rejectUnauthorized: false } } : {})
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