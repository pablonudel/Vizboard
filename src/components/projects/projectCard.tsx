import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { project } from "@/types/project";
import Link from "next/link";




export async function ProjectCard (project: project) {
  let schema;
  if (!project.dbSchema){
    schema = {status: "pending", label: "Processing..."}
    const response = await fetch(`http://localhost:3000/api/createschema?projectId=${project.id}&userId=${project.userId}`)
    const data = await response.json()
    if (data.error) {
      schema = {status: "error", label: "Fail creating schema"}
    } else {
      schema = {status: "success", label: "Schema created"}
    }
  } else {
    schema = {status: "success", label: "Schema created"}
  }
  const link = schema.status === "pending" || schema.status === "error" ? "#" : `/projects/${project.id}/dashboard`
  const cursor = schema.status === "pending" || schema.status === "error" ? "default" : "pointer"
  const opacity = schema.status === "pending" || schema.status === "error" && "opacity-50"

  return (
    <Link href={link} scroll={false} className={`cursor-${cursor} ${opacity}`}>
      <Card>
        <CardHeader>
          <CardTitle className="text-3xl font-light truncate">{project.title}</CardTitle>
          <CardDescription>
            Created: {project.createdAt ? new Date(project.createdAt).toLocaleDateString() : "Unknown"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p>DataBase: {project.database}</p>
          <p>{schema.label}</p>
        </CardContent>
      </Card>
    </Link>
  )
}
