import Knex from "knex";

type DbConfig = {
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
};

export async function testDbConnection(config: DbConfig): Promise<{ success: boolean; error?: string }> {
  const knex = Knex({
    client: "pg",
    connection: {
      host: config.host,
      port: config.port,
      user: config.user,
      password: config.password,
      database: config.database,
      ssl: config.host === "localhost" ? false : { rejectUnauthorized: false },
    },
    pool: { min: 0, max: 1 },
  });

  try {
    await knex.raw("SELECT 1");
    return { success: true };
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return { success: false, error: errorMessage };
  } finally {
    await knex.destroy();
  }
}