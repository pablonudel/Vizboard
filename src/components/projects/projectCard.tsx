"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { project } from "@/types/project";
import Link from "next/link";
import useSWR from 'swr';

const fetcher = async (url: string) => {
  const res = await fetch(url);
  if (!res.ok) {
    // const errorData = await res.json()
    throw new Error("Fail creating schema");
  }
  return res.json()
};

export function ProjectCard (project: project) {
  const {data, error, isLoading} = useSWR(!project.dbSchema &&`/api/createschema?projectId=${project.id}&userId=${project.userId}`, fetcher, {
    shouldRetryOnError: false,
  })

  let status = "Schema created";
  let dashLink = `/projects/${project.id}/dashboard`

  if (!project.dbSchema) {
    if (isLoading) {
      status = "Processing...";
      dashLink = "#"
    } else if (error) {
      status = "Fail creating schema";
      dashLink = "#"
    } else if (data) {
      status = "Schema created";
      dashLink = `/projects/${project.id}/dashboard`
    }
  }
  
  return (
    <Link href={dashLink} scroll={false} className={`${isLoading || error ? "opacity-50 cursor-default" : "opacity-100 cursor-pointer"}`}>
      <Card>
        <CardHeader>
          <CardTitle className="text-3xl font-light truncate">{project.title}</CardTitle>
          <CardDescription>
            Created: {project.createdAt ? new Date(project.createdAt).toLocaleDateString() : "Unknown"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p>DataBase: {project.database}</p>
          <p>Status: {status}</p>
        </CardContent>
      </Card>
    </Link>
  )
}
