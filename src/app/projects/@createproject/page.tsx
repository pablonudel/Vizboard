import { Navbar } from "@/components/navbar";
import { ProjectForm } from "@/components/projects/projectForm";


export default function Page() {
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