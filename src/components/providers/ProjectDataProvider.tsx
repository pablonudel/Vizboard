'use client';

import React, { createContext, useContext } from "react";

const ProjectDataContext = createContext(null);

export function ProjectDataProvider({ initialProjectData, children }) {
  return (
    <ProjectDataContext.Provider value={initialProjectData}>
      {children}
    </ProjectDataContext.Provider>
  );
}

export function useProjectData() {
  const ctx = useContext(ProjectDataContext);
  if (!ctx) throw new Error("useProjectData must be used within ProjectDataProvider");
  return ctx;
}