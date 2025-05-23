"use client"
import { signOut } from "next-auth/react";
import { Button } from "./button"

export const LogOutBtn = () => {
  
  const handleLogOut = async () => {
    await signOut();
  }

  return (
    <Button onClick={handleLogOut}>
      Logout
    </Button>
  )
} 
