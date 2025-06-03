import { ListUserProjects } from "@/app/actions/listUserProjects";
import { Navbar } from "@/components/navbar";
import { ProjectList } from "@/components/projects/projectsList";
import { auth } from "@/lib/auth/auth";
import { decrypt } from "@/lib/crypto/crypto";
import { redirect } from "next/navigation";

export default async function Page() {
  const session = await auth()
  if (!session || !session.user) redirect("/");
  const userProjects = await ListUserProjects(session.user.id) ?? [];

  const projectsList = userProjects.map(project => {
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
    return { ...project, database };
  });

  return (
    <div>
      <Navbar />
      <ProjectList projects={projectsList} />
      {/* <div className="mx-6">
        <h1 className="text-7xl font-thin mb-6">Projects</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 2xl:grid-cols-6 gap-3 mb-6">
          {projectsList.map(project => (
            <Card key={project.id} className="cursor-pointer">
              <CardHeader>
                <CardTitle className="text-3xl font-light truncate">{project.title}</CardTitle>
                <CardDescription>Created: {new Date(project.createdAt).toLocaleDateString()}</CardDescription>
              </CardHeader>
              <CardContent>
                <p>DataBase: {project.dbName}</p>
              </CardContent>
            </Card>
          ))}
          <Dialog>
            <DialogTrigger asChild>
              <Card className="flex justify-center items-center bg-transparent border-dashed border-3 cursor-pointer shadow-none">
                <CardContent>
                  Create new project
                </CardContent>
              </Card>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Create New Project</DialogTitle>  
              </DialogHeader>
              <ProjectForm/>
            </DialogContent>
          </Dialog>
        </div>
      </div> */}
    </div>
  );
}