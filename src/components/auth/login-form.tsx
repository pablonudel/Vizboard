"use client"

import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { LoginSchema } from "@/lib/auth/authSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { signIn } from "next-auth/react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { CardWrapper } from "./cardWrapper";
import { useLanguage } from "@/contexts/language-context";

export function LoginForm() {
  const form = useForm({
    resolver: zodResolver(LoginSchema),
    defaultValues: {
      email: "",
      password: ""
    }
  });

  const { t } = useLanguage();

  async function CredentialsLogin(data: z.infer<typeof LoginSchema>) {
    const result = await signIn("credentials", {
      email: data.email.toLowerCase(),
      password: data.password,
      redirect: false,
    });
    console.log(result);

    if (result.error && result.error === "Configuration") {
      const msg = "Invalid email or password, or email is registered with Google or GitHub."
      toast.error(msg);
      return;
    }
  }

  return (
    <CardWrapper
      title={t('welcome_back')}
      subtitle={t('login_with_oauth')}
      formsubtitle={t('or_continue_with')}
      backButtonHref="/signup"
      backButtonLabel={t('sign_up')}
      backText={t('already_have_account')}
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(CredentialsLogin)} className="space-y-6">
          <div className="space-y-4">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email *</FormLabel>
                  <FormControl>
                    <Input {...field} type="email" placeholder="johndoe@email.com" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Password *</FormLabel>
                  <FormControl>
                    <Input {...field} type="password" placeholder="••••••••" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <Button type="submit" className="w-full">
            {t('login')}
          </Button>
        </form>
      </Form>
    </CardWrapper>
  );
}