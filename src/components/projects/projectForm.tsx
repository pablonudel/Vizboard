"use client"

import { CreateProject } from "@/app/actions/project/createProject";
import { ProjectSchema } from "@/app/actions/project/projectSchema";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { zodResolver } from "@hookform/resolvers/zod";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "../ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "../ui/form";

export function ProjectForm({ onSuccess }: { onSuccess?: () => void }){
  const { data: session } = useSession();
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm({
    resolver: zodResolver(ProjectSchema),
    defaultValues: {
      title:"",
      description:"",
      host:"",
      port: 5432,
      database:"",
      user:"",
      password:"",
    }
  })

  // --- Handle Form Submission ---
  const onSubmit = async (values: z.infer<typeof ProjectSchema>) => {
    if (!session?.user?.id) {
      toast.error("User not authenticated. Please log in.") 
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await CreateProject(
        { ...values, port: String(values.port) },
        session.user.id
      );

      if (result.success) {
        router.refresh();
        if (onSuccess) onSuccess();
        console.log("Project created successfully!", result.project);
        form.reset();
        toast.success("Project created successfully!") 
        router.push('/projects');
      } else {
        console.error("Failed to create project:", result.error);
        toast.error(result.message) 
      }
    } catch (error) {
      console.error("Submission error:", error);
      toast.error("An unexpected error occurred during submission.")
    } finally {
      setIsSubmitting(false);
    }
  };

  // --- Port Input Change Handler (Improved) ---
  const handlePortChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "");
    form.setValue("port", value ? Number(value) : 0, { shouldValidate: true });
  };
  
  return (
    <Form {...form}>
      <form className="space-y-6" onSubmit={form.handleSubmit(onSubmit)}>
        <div className="space-y-4">
          <FormField
            control={form.control}
            name="title"
            render={({field}) => (
              <FormItem>
                <FormControl>
                  <input {...field}
                    type="title"
                    placeholder="Project Title *"
                    className="w-full text-3xl font-extrabold border-b-3 p-1 border-dotted focus:outline-none"
                  />
                </FormControl>
                <FormMessage/>
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="description"
            render={({field}) => (
              <FormItem>
                <FormLabel>Description</FormLabel>
                <FormControl>
                  <Textarea {...field}/>
                </FormControl>
                <FormMessage/>
              </FormItem>
            )}
          />
          <p className="text-2xl border-b-2 mb-3">Connection setup</p>
          <div className="flex gap-3 items-start">
            <FormField
              control={form.control}
              name="host"
              render={({field}) => (
                <FormItem className="w-9/10">
                  <FormLabel>Host *</FormLabel>
                  <FormControl>
                    <Input {...field} type="text"/>
                  </FormControl>
                  <FormMessage/>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="port"
              render={({field}) => (
                <FormItem>
                  <FormLabel>Port *</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      onChange={handlePortChange}
                      value={field.value}
                    />
                  </FormControl>
                  <FormMessage/>
                </FormItem>
              )}
            />
          </div>
          <FormField
            control={form.control}
            name="database"
            render={({field}) => (
              <FormItem>
                <FormLabel>Database *</FormLabel>
                <FormControl>
                  <Input {...field} type="text"/>
                </FormControl>
                <FormMessage/>
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="user"
            render={({field}) => (
              <FormItem>
                <FormLabel>User *</FormLabel>
                <FormControl>
                  <Input {...field} type="text"/>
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
                  <Input {...field} type="password"/>
                </FormControl>
                <FormMessage/>
              </FormItem>
            )}
          />
        </div>
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? "Creating Project..." : "Create Project"}
        </Button>
      </form>
    </Form>
  )
}