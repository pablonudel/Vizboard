"use client"

import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useState } from "react";
import { ProjectForm } from "./projectForm";

export function CreateProjectCard() {
  const [open, setOpen] = useState(false);
  
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Card className="flex justify-center items-center bg-transparent border-dashed border-3 cursor-pointer shadow-none" onClick={() => setOpen(true)}>
          <CardContent>
            Create new project
          </CardContent>
        </Card>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]" aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle>Create New Project</DialogTitle>  
        </DialogHeader>
        <ProjectForm onSuccess={() => setOpen(false)}/>
      </DialogContent>
    </Dialog>
  )
}
