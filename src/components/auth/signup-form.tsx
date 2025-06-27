"use client"

import { SignUp } from "@/app/actions/auth/signUp";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { SignupSchema } from "@/lib/auth/authSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import z from "zod";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { CardWrapper } from "./cardWrapper";
import { useLanguage } from "@/contexts/language-context";

export function SignupForm() {
  const { data: session } = useSession()
  const router = useRouter();
  const { t } = useLanguage();

  useEffect(() => {
    if (session) {
      router.push("/projects");
    }
  }, [session, router]);

  const form = useForm({
    resolver: zodResolver(SignupSchema),
    defaultValues: {
      firstName:"",
      lastName:"",
      email:"",
      password:""
    }
  })

  async function HandleSignup(data: z.infer<typeof SignupSchema>) {
    const res = await SignUp(data);
    if (res.success) {
      await signIn("credentials", {
        email: data.email,
        password: data.password
      });
    } else {
      toast.error(res.message)
    }
  }

  return (
    <CardWrapper
      title={t('sign_up')}
      subtitle={t('login_with_oauth')}
      formsubtitle={t('or_continue_with')}
      backButtonHref="/login"
      backButtonLabel={t('login')}
      backText={t('already_have_account')}
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(HandleSignup)} className="space-y-6">
          <div className="space-y-4">
            <FormField
              control={form.control}
              name="firstName"
              render={({field}) => (
                <FormItem>
                  <FormLabel>First Name *</FormLabel>
                  <FormControl>
                    <Input {...field} type="text" placeholder="John"/>
                  </FormControl>
                  <FormMessage/>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="lastName"
              render={({field}) => (
                <FormItem>
                  <FormLabel>Last Name *</FormLabel>
                  <FormControl>
                    <Input {...field} type="text" placeholder="Doe"/>
                  </FormControl>
                  <FormMessage/>
                </FormItem>
              )}
            />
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
            Create account
          </Button>
        </form>
      </Form>
    </CardWrapper>
  )
}
