import CreateDbSchema from "@/app/actions/project/createDbSchema";
import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    const tables = await CreateDbSchema(
      "3dcd2d03-616a-44ed-94aa-0f848faca6ef",
      "8b02f249-5a8f-440f-9e62-1918b5d4dfe6"
    );
    res.status(200).json({ tables });
  } catch (error) {
    res.status(500).json({ error });
  }
}