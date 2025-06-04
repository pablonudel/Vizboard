import { project } from "@/types/project";
import { CreateProjectCard } from "./createProjectCard";
import { ProjectCard } from "./projectCard";


interface ProjectListProps {
  projects: project[];
}

export function ProjectList({ projects }: ProjectListProps) {

  return (
    <div className="mx-6">
      <h1 className="text-7xl font-thin mb-6">Projects</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 2xl:grid-cols-6 gap-3 mb-6">
        {projects.map(project => (
          <ProjectCard key={project.id} {...project} />
        ))}
        <CreateProjectCard/>
      </div>
    </div>
  )
}