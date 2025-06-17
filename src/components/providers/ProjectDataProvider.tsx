'use client';

import React, { createContext, useContext, ReactNode } from "react";
import { JsonValue } from '@prisma/client/runtime/library';

interface ProjectData {
  id: string;
  userId: string;
  title: string;
  description: string | null;
  dbSchema: JsonValue;
  lastIntrospectionAt: Date;
  updatedAt: Date;
  isPublic: boolean;
  widgets: JsonValue[];
}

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