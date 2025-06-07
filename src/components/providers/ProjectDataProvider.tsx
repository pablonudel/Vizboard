'use client';

import { useProjectStore } from '@/lib/store/projectStore';
import { DatabaseSchema } from '@/types/project';
import { Widget } from '@prisma/client';
import { useEffect } from 'react';

interface ProjectDataProviderProps {
  initialProjectData: {
    id: string | undefined;
    userId: string;
    title: string;
    description: string | null;
    dbSchema: DatabaseSchema;
    lastIntrospectionAt: Date | null;
    updatedAt: Date;
    isPublic: boolean;
    widgets: Widget[] | []; // Asegúrate de que este tipo coincida con tu store
  } | null;
  children: React.ReactNode;
}

export function ProjectDataProvider({ initialProjectData, children }: ProjectDataProviderProps) {
  const setProjectData = useProjectStore((state) => state.setProjectData);

  useEffect(() => {
    // Solo actualiza el store si hay datos iniciales
    if (initialProjectData) {
      setProjectData(initialProjectData);
    }
  }, [initialProjectData, setProjectData]); // Asegúrate de que las dependencias sean correctas

  return <>{children}</>;
}