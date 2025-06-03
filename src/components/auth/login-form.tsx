"use client"

import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { LoginSchema } from "@/lib/auth/authSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { CardWrapper } from "./cardWrapper";

export function LoginForm() {
  const { data: session } = useSession()
  const router = useRouter();

  useEffect(() => {
      if (session) {
        router.push("/projects");
      }
    }, [session, router]);

  const form = useForm({
    resolver: zodResolver(LoginSchema),
    defaultValues: {
      email:"",
      password:""
    }
  })

  async function CredentialsLogin(data: z.infer<typeof LoginSchema>){
    const result = await signIn("credentials", {
      email: data.email.toLowerCase(),
      password: data.password,
      redirect: false,
    });
    
    
    if (result.error) {
      let msg = result.error;
      if (msg === "Configuration") {
        msg = "Invalid email or password, or email is registered with Google or GitHub.";
      }
      toast.error(msg);
      return;
    }
    
    router.push("/projects");
  }

  return (
    <CardWrapper
      title="Welcome back"
      subtitle="Login with your Google or GitHub account"
      formsubtitle="Or continue with"
      backButtonHref="/signup"
      backButtonLabel="Sign up"
      backText="Don&apos;t have an account?"
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(CredentialsLogin)} className="space-y-6">
          <div className="space-y-4">
            <FormField
              control={form.control}
              name="email"
              render={({field}) => (
                <FormItem>
                  <FormLabel>Email *</FormLabel>
                  <FormControl>
                    <Input {...field} type="email" placeholder="johndoe@email.com"/>
                  </FormControl>
                  <FormMessage/>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({field}) => (
                <FormItem>
                  <FormLabel>Password *</FormLabel>
                  <FormControl>
                    <Input {...field} type="password" placeholder="••••••••"/>
                  </FormControl>
                  <FormMessage/>
                </FormItem>
              )}
            />
          </div>
          <Button type="submit" className="w-full">
            Login
          </Button>
        </form>
      </Form>
    </CardWrapper>
  )
}
