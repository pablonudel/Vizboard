import { SignupForm } from "@/components/auth/signup-form"

export default function LoginPage() {
  return (
    <div className="flex items-center justify-center bg-muted p-6">
      <div className="w-full max-w-sm">
        <SignupForm />
      </div>
    </div>
  )
}
