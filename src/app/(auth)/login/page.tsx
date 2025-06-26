"use client"

import { LoginForm } from "@/components/auth/login-form";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function LoginPage() {
  const { data: session } = useSession()
  const router = useRouter();

  useEffect(() => {
      if (session) {
        router.push("/projects");
      }
    }, [session, router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted p-6">
      <div className="w-full max-w-sm">
        <LoginForm />
      </div>
    </div>
  )
}
