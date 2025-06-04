import CreateDbSchema from "@/app/actions/project/createDbSchema";
import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    const tables = await CreateDbSchema(
      "94898779-7140-433a-b5b6-9b5d15944255",
      "dda3648a-5d0b-4f0a-b0d9-a6e147316d17"
    );
    res.status(200).json({ tables });
  } catch (error) {
    res.status(500).json({ error });
  }
}