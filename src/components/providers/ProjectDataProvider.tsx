'use client';

import type { ProjectData } from "@/types/dashboard/shared";
import { createContext, ReactNode, useContext } from "react";
import { useSession } from "next-auth/react";
import useSWR from "swr";

interface ProjectDataProviderProps {
  initialProjectData: ProjectData;
  children: ReactNode;
}

const ProjectDataContext = createContext<ProjectData | null>(null);

export function ProjectDataProvider({ initialProjectData, children }: ProjectDataProviderProps) {
  const projectId = initialProjectData?.id;
  const { data: session } = useSession();
  // Solo usar SWR si hay sesión, si no, solo fallbackData
  const swrKey = projectId && session?.user?.id ? `/api/projects/${projectId}/dashboard` : null;
  const { data: swrData } = useSWR(
    swrKey,
    async (url) => {
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch project dashboard");
      const json = await res.json();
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