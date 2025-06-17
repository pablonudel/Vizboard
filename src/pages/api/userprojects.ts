import { GetUserProjects } from "@/app/actions/project/crudProjects";
import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { userId } = req.query;
  if (!userId || typeof userId !== "string") {
    return res.status(400).json({ projects: [], error: "Missing userId" });
  }
  try {
    const projects = await GetUserProjects(userId);
    res.status(200).json({ projects });
  } catch (dbError) {
    console.error("Database error:", dbError);
    res.status(500).json({ projects: [], error: "Error fetching projects" });
  }
}