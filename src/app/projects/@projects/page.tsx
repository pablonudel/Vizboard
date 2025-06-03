import { ListUserProjects } from "@/app/actions/project/listUserProjects";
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
    </div>
  );
}