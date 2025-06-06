import { GetAllProjects } from "@/app/actions/project/getAllProjects";
import { Navbar } from "@/components/navbar";
import { ProjectForm } from "@/components/projects/projectForm";
import { ProjectList } from "@/components/projects/projectsList";
import { auth } from "@/lib/auth/auth";
import { decrypt } from "@/lib/crypto/crypto";

export default async function ProjectsPage() {
  const session = await auth();
  const userProjects = session?.user && await GetAllProjects(session.user.id);

  const projectsList = userProjects?.map(project => {
    let database = "";
    try {
      if (typeof project.dbAccess === "string") {
        const decrypted = decrypt(project.dbAccess);
        const dbJson = JSON.parse(decrypted);
        database = dbJson.database;
      } else {
        database = "N/A";
      }
    } catch (e) {
      console.log(e);
      database = "N/A";
    }
    return { 
      id: project.id,
      userId: project.userId,
      title: project.title,
      database,
      createdAt: project.createdAt,
      dbSchema: project.dbSchema,
      description: project.description,
      lastIntrospectionAt: project.lastIntrospectionAt,
      isPublic: project.isPublic,
      dbAccess: project.dbAccess,
      updatedAt: project.updatedAt
    };
  });

  if (!userProjects || userProjects.length === 0) {
    return (
      <div className="flex flex-col min-h-screen">
        <Navbar />
        <div className="flex items-center justify-center grow">
          <div className="sm:max-w-[500px] mx-6">
            <h1 className="text-center mb-3 text-2xl">Ready to see your data come to life?<br /> Create your first project now!</h1>
            <div className="p-6 border rounded-md">
              <ProjectForm />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Navbar />
      <ProjectList projects={projectsList ?? []} />
    </div>
  );
}