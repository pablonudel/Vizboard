"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import Link from "next/link";
import { useState } from "react";
import { ProjectForm } from "./projectForm";


type Project = {
  id: string | number;
  title: string;
  createdAt: string | Date;
  database: string;
};

interface ProjectListProps {
  projects: Project[];
}

export function ProjectList({ projects }: ProjectListProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="mx-6">
      <h1 className="text-7xl font-thin mb-6">Projects</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 2xl:grid-cols-6 gap-3 mb-6">
        {projects.map(project => (
          <Link key={project.id} href={`/projects/${project.id}/dashboard`}>
          <Card className="cursor-pointer">
            <CardHeader>
              <CardTitle className="text-3xl font-light truncate">{project.title}</CardTitle>
              <CardDescription>Created: {new Date(project.createdAt).toLocaleDateString()}</CardDescription>
            </CardHeader>
            <CardContent>
              <p>DataBase: {project.database}</p>
            </CardContent>
          </Card>
          </Link>
        ))}
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Card className="flex justify-center items-center bg-transparent border-dashed border-3 cursor-pointer shadow-none" onClick={() => setOpen(true)}>
              <CardContent>
                Create new project
              </CardContent>
            </Card>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Create New Project</DialogTitle>  
            </DialogHeader>
            <ProjectForm onSuccess={() => setOpen(false)}/>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}