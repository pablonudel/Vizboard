import { ListUserProjects } from "@/app/actions/project/listUserProjects";
import { auth } from "@/lib/auth/auth";
import { redirect } from "next/navigation";
import React from 'react';


export default async function Layout({createproject, projects}: {createproject: React.ReactNode, projects: React.ReactNode}) {
  const session = await auth()
  if (!session || !session.user) redirect("/");
  const userProjects = await ListUserProjects(session.user.id) ?? [];
  
  return (
    <>
      {userProjects?.length > 0 ? projects : createproject}
    </>
  );
}