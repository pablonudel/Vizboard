import Knex from "knex";
import type { NextApiRequest, NextApiResponse } from "next";

type Response = { success: boolean; error?: string };

export default async function handler(req: NextApiRequest, res: NextApiResponse<Response>) {
  if (req.method !== "POST") {
    return res.status(405).json({ success: false, error: "Method Not Allowed" });
  }

  const { host, port, user, password, database } = req.body;
  if (!host || !port || !user || !password || !database) {
    return res.status(400).json({ success: false, error: "Missing connection parameters" });
  }

  const knex = Knex({
    client: "pg",
    connection: {
      host,
      port: Number(port),
      user,
      password,
      database,
      ssl: host === "localhost" ? false : { rejectUnauthorized: false },
    },
    pool: { min: 0, max: 1 },
  });

  try {
    await knex.raw("SELECT 1");
    return res.status(200).json({ success: true });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return res.status(500).json({ success: false, error: errorMessage });
  } finally {
    await knex.destroy();
  }
}
