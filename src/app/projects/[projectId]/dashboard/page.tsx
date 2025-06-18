// TODO: Dashboard temporarily disabled during refactoring
import { auth } from "@/lib/auth/auth";
import { redirect } from "next/navigation";

export default async function Page({ params }: { params: Promise<{ projectId: string }> }) {
  const session = await auth()
  if (!session) redirect("/login");

  const { projectId } = await params;
  
  return (
    <div id="dashboard-root" className="p-8">
      <h1 className="text-2xl font-bold mb-4">Dashboard</h1>
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <p className="text-yellow-800">
          Dashboard is temporarily disabled while we refactor the project structure.
        </p>
        <p className="text-sm text-yellow-600 mt-2">
          Project ID: {projectId}
        </p>
      </div>
    </div>
  )
}
