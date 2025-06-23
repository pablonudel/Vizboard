'use client';

import type { ProjectData } from "@/types/dashboard/shared";
import { createContext, ReactNode, useContext } from "react";
import useSWR from "swr";
import { useSession } from "next-auth/react";

interface ProjectDataProviderProps {
  initialProjectData: ProjectData;
  children: ReactNode;
}

const ProjectDataContext = createContext<ProjectData | null>(null);

export function ProjectDataProvider({ initialProjectData, children }: ProjectDataProviderProps) {
  // Obtener el id del proyecto
  const projectId = initialProjectData?.id;
  const { data: session } = useSession();
  // Usar SWR para obtener siempre el projectData actualizado
  const { data: swrData } = useSWR(
    projectId && session?.user?.id
      ? `/api/projects/${projectId}/dashboard`
      : null,
    async (url) => {
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch project dashboard");
      const json = await res.json();
      // El backend devuelve { project, schemas, widgets, connections }
      return {
        ...json.project,
        schemas: json.schemas,
        connections: json.connections,
        widgets: json.widgets,
      };
    },
    {
      fallbackData: initialProjectData,
      revalidateOnFocus: true,
      revalidateOnReconnect: true,
    }
  );
  // Proveer el projectData actualizado (de SWR o inicial)
  return (
    <ProjectDataContext.Provider value={swrData || initialProjectData}>
      {children}
    </ProjectDataContext.Provider>
  );
}

export function useProjectData(): ProjectData {
  const ctx = useContext(ProjectDataContext);
  if (!ctx) throw new Error("useProjectData must be used within ProjectDataProvider");
  return ctx;
}