'use client';

import type { ProjectData } from "@/types/dashboard/shared";
import { createContext, ReactNode, useContext } from "react";

interface ProjectDataProviderProps {
  initialProjectData: ProjectData;
  children: ReactNode;
}

const ProjectDataContext = createContext<ProjectData | null>(null);

export function ProjectDataProvider({ initialProjectData, children }: ProjectDataProviderProps) {
  return (
    <ProjectDataContext.Provider value={initialProjectData}>
      {children}
    </ProjectDataContext.Provider>
  );
}

export function useProjectData(): ProjectData {
  const ctx = useContext(ProjectDataContext);
  if (!ctx) throw new Error("useProjectData must be used within ProjectDataProvider");
  return ctx;
}