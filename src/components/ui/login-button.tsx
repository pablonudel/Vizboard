"use client"
import { useRouter } from "next/navigation"
import { Button } from "./button"

export const LogInBtn = () => {

  const router = useRouter()

  const handleLogIn = () => {
    router.push("/login")
  }

  return (
    <Button onClick={handleLogIn}>
      Login
    </Button>
  )
} 
