"use client"

import { deleteProject, regenerateProjectSchemas, revalidateProjectConnections, updateProject, getProjectWithConnections } from "@/app/actions/project";
import { ProjectForm } from "@/components/projects";
import { useProjects } from "@/hooks/projects";
import { ProjectListItem } from "@/lib/projects/types";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useMemo, useCallback } from "react";
import { toast } from "sonner";
import { Loading } from "@/components/ui/loading";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Edit, Globe, MoreHorizontal, Plus, Star, StarOff, Trash2, Folder, Search, ArrowUpDown, FileText, Calendar, Grid, List, BarChart2, Database, Check, TriangleAlert, History, Eye, EyeOff } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { useLanguage } from "@/contexts/language-context";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export default function ProjectsPage() {
  // All hooks at the very top, always called
  const { data: session, status } = useSession();
  const router = useRouter();
  const { t } = useLanguage();
  const { projects: userProjects, isLoading, mutate } = useProjects(session?.user?.id || "");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"name" | "date" | "favorites">("date");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<ProjectListItem | null>(null);
  const [editingProjectData, setEditingProjectData] = useState<any>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deletingProject, setDeletingProject] = useState<ProjectListItem | null>(null);
  const [deleteInput, setDeleteInput] = useState("");
  const [isLoadingProjectId, setIsLoadingProjectId] = useState<string | null>(null);
  useEffect(() => {
    const savedFavorites = localStorage.getItem("project-favorites");
    if (savedFavorites) {
      try {
        const parsed = JSON.parse(savedFavorites);
        setFavorites(new Set(parsed));
      } catch (error) {
        console.error("Failed to parse favorites:", error);
      }
    }
  }, []);
  useEffect(() => {
    localStorage.setItem("project-favorites", JSON.stringify(Array.from(favorites)));
  }, [favorites]);
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);
  const toggleFavorite = useCallback((projectId: string) => {
    setFavorites(prev => {
      const newFavorites = new Set(prev);
      if (newFavorites.has(projectId)) {
        newFavorites.delete(projectId);
        toast.success("Projet retiré des favoris", { id: "favorite-toast" });
      } else {
        newFavorites.add(projectId);
        toast.success("Projet ajouté aux favoris", { id: "favorite-toast" });
      }
      return newFavorites;
    });
  }, []);
  const isFavorite = useCallback((projectId: string) => favorites.has(projectId), [favorites]);
  const filteredProjects = useMemo(() => {
    if (!userProjects) return [];
    let filtered = userProjects
      .filter(project => 
        (project.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
         project.description?.toLowerCase().includes(searchQuery.toLowerCase()))
      )
      .sort((a, b) => {
        switch (sortBy) {
          case "name":
            return a.title.localeCompare(b.title);
          case "date":
            return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
          case "favorites":
            const aFav = isFavorite(a.id);
            const bFav = isFavorite(b.id);
            if (aFav && !bFav) return -1;
            if (!aFav && bFav) return 1;
            return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
          default:
            return 0;
        }
      });
    return filtered;
  }, [userProjects, searchQuery, sortBy, favorites, isFavorite]);
  const openCreateDialog = useCallback(() => setIsCreateDialogOpen(true), []);
  const closeCreateDialog = useCallback(() => setIsCreateDialogOpen(false), []);
  const openEditDialog = useCallback(async (project: ProjectListItem) => {
    setEditingProject(project);
    setIsEditDialogOpen(true);
    // Charge les infos détaillées du projet (y compris connexions)
    const result = await getProjectWithConnections(project.id, session?.user?.id || "");
    if (result.success && result.data) {
      setEditingProjectData(result.data);
    } else {
      toast.error("Impossible de charger les détails du projet");
      setEditingProjectData(null);
    }
  }, [session]);
  const closeEditDialog = useCallback(() => {
    setEditingProject(null);
    setIsEditDialogOpen(false);
  }, []);
  const openDeleteDialog = useCallback((project: ProjectListItem) => {
    setDeletingProject(project);
    setIsDeleteDialogOpen(true);
  }, []);
  const closeDeleteDialog = useCallback(() => {
    setDeletingProject(null);
    setIsDeleteDialogOpen(false);
    setDeleteInput("");
  }, []);
  // All hooks above, now do conditional returns
  if (status === "loading" || isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loading />
      </div>
    );
  }
  if (!session?.user?.id) {
    return <div>{t("not_authenticated")}</div>;
  }

  const projectsList: ProjectListItem[] = userProjects || [];

  const handleProjectDelete = async (projectId: string) => {
    if (!session?.user?.id) {
      toast.error("User not authenticated");
      return;
    }

    try {
      setDeletingId(projectId);
      const result = await deleteProject(projectId, session.user.id);
      
      if (result.success) {
        toast.success(result.message || "Project deleted successfully");
        mutate();
      } else {
        toast.error(result.error || "Failed to delete project");
      }
    } catch (error) {
      console.error("Error deleting project:", error);
      toast.error("Failed to delete project");
    } finally {
      setDeletingId(null);
    }
  };

  const handleProjectShare = (project: ProjectListItem) => {
    // TODO: Implement project sharing
    toast.success(`Share project: ${project.title}`);
  };

  const handleProjectRevalidate = async (projectId: string) => {
    setIsLoadingProjectId(projectId);
    try {
      const result = await revalidateProjectConnections(projectId, session?.user?.id || "");
      if (result.success && 'results' in result && result.results) {
        const successful = result.results.filter(r => r.status === 'success').length;
        const total = result.results.length;
        toast.success(`Revalidation completed: ${successful}/${total} connections validated`);
        mutate();
      } else {
        toast.error(result.error || "Revalidation failed");
      }
    } catch (error) {
      console.error("Error revalidating project:", error);
      toast.error("Failed to revalidate project connections");
    } finally {
      setIsLoadingProjectId(null);
    }
  };

  const handleProjectSchemasRegenerate = async (projectId: string) => {
    setIsLoadingProjectId(projectId);
    try {
      const result = await regenerateProjectSchemas(projectId, session?.user?.id || "");
      if (result.success && result.data) {
        toast.success(`Schema regeneration completed: ${result.data.successfulRegeneration}/${result.data.totalConnections} schemas regenerated`);
        mutate();
      } else {
        toast.error(result.error || "Schema regeneration failed");
      }
    } catch (error) {
      console.error("Error regenerating schemas:", error);
      toast.error("Failed to regenerate schemas");
    } finally {
      setIsLoadingProjectId(null);
    }
  };

  const handleTogglePublic = async (project: ProjectListItem) => {
    if (!session?.user?.id) {
      toast.error("User not authenticated");
      return;
    }
    setIsLoadingProjectId(project.id);
    try {
      const result = await updateProject({
        id: project.id,
        isPublic: !project.isPublic,
      });
      if (result.success) {
        toast.success(
          !project.isPublic
            ? t("Le projet est maintenant public !")
            : t("Le projet est maintenant privé !")
        );
        mutate();
      } else {
        toast.error(result.error || "Failed to update project");
      }
    } catch (error) {
      toast.error("Failed to update project");
    } finally {
      setIsLoadingProjectId(null);
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between space-y-4 md:space-y-0">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight">{t("projects")}</h2>
          </div>
        </div>
        <Separator />
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-4">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-4 w-full md:w-auto">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Search projects..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    if (e.target.value.length > 2) {
                      toast.info("Recherche en cours...");
                    }
                  }}
                  className="pl-10"
                />
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="w-full sm:w-auto">
                    <ArrowUpDown className="mr-2 h-4 w-4" />
                    Sort by: {sortBy === "name" ? "Name" : sortBy === "date" ? "Date" : "Favorites"}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => {
                    setSortBy("name");
                    toast.info("Trié par nom (A-Z)");
                  }}>
                    <FileText className="mr-2 h-4 w-4" />
                    Name
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => {
                    setSortBy("date");
                    toast.info("Trié par date (plus récent)");
                  }}>
                    <Calendar className="mr-2 h-4 w-4" />
                    Date
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => {
                    setSortBy("favorites");
                  }}>
                    <Star className="mr-2 h-4 w-4" />
                    Favorites
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
              <Button
                variant={viewMode === "grid" ? "default" : "outline"}
                size="icon"
                onClick={() => setViewMode("grid")}
              >
                <Grid className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === "list" ? "default" : "outline"}
                size="icon"
                onClick={() => setViewMode("list")}
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <Button className="w-full md:w-auto" onClick={openCreateDialog}>
            <Plus className="mr-2 h-4 w-4" /> {t("create_new_project")}
          </Button>
        </div>
        {/* Project Cards Grid/List */}
        <div className={viewMode === "grid" ? "grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" : "space-y-4"}>
          {filteredProjects.length === 0 ? (
            <div className="col-span-full flex flex-col items-center justify-center p-8 text-center text-muted-foreground">
              <Folder className="h-12 w-12 mb-4" />
              <h3 className="text-xl font-semibold mb-2">{t("no_projects_yet")}</h3>
              <p className="mb-4">{t("start_by_creating_one")}</p>
              <Button onClick={openCreateDialog}>
                <Plus className="mr-2 h-4 w-4" /> {t("create_new_project")}
              </Button>
            </div>
          ) : (
            filteredProjects.map(project => (
              <Card key={project.id} className="relative overflow-hidden transition-all duration-200 border border-transparent hover:border-primary/40 hover:shadow-2xl hover:scale-[1.025] group h-[340px] min-h-[340px] max-h-[340px] flex flex-col">
                {isLoadingProjectId === project.id && (
                  <div className="absolute inset-0 z-20 bg-black/40 flex items-center justify-center">
                    <Loading hideText className="w-8 h-8 text-white animate-spin" />
                  </div>
                )}
                <CardHeader className="flex flex-col gap-2 pb-2 relative">
                  <div className="flex flex-row items-start justify-between w-full">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2">
                        <CardTitle className="truncate text-lg md:text-xl font-bold text-foreground max-w-full cursor-pointer">
                          {project.title}
                        </CardTitle>
                        <Badge variant={project.isPublic ? "default" : "secondary"} className="text-xs">
                          {project.isPublic ? "Public" : "Private"}
                        </Badge>
                        {isFavorite(project.id) && (
                          <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {/* Last Modified Date Badge - top right */}
                      <Badge className="flex items-center gap-1 px-2 py-0.5 text-xs rounded-md font-medium h-6 bg-gray-700 text-white ml-2">
                        <History size={13} strokeWidth={2}/>
                        <span>{new Date(project.updatedAt).toLocaleDateString()}</span>
                      </Badge>
                      {/* DropdownMenu for actions */}
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreHorizontal className="h-4 w-4" />
                            <span className="sr-only">Open menu</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-56">
                          <DropdownMenuItem
                            className={`font-semibold px-2 py-2 rounded transition-colors focus:outline-none focus:ring-0 focus:ring-offset-0
                              ${project.isPublic
                                ? 'bg-green-700 hover:bg-green-800 text-white'
                                : 'bg-orange-700 hover:bg-orange-800 text-white'}
                            `}
                            onClick={() => !isLoadingProjectId && handleTogglePublic(project)}
                            disabled={isLoadingProjectId === project.id}
                          >
                            <span className="flex items-center gap-2 flex-1">
                              {project.isPublic ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                              {project.isPublic ? 'Make Private' : 'Make Public'}
                            </span>
                            <span className={`text-xs font-bold uppercase opacity-80 ml-2`}>{project.isPublic ? 'PUBLIC' : 'PRIVATE'}</span>
                          </DropdownMenuItem>
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuItem onClick={() => openEditDialog(project)}>
                            <Edit className="mr-2 h-4 w-4" />
                            Edit Project
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => openDeleteDialog(project)} className="text-destructive focus:text-destructive">
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete Project
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => handleProjectRevalidate(project.id)} disabled={isLoadingProjectId === project.id}>
                            <Database className="mr-2 h-4 w-4" />
                            Check DB Connections
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleProjectSchemasRegenerate(project.id)} disabled={isLoadingProjectId === project.id}>
                            <BarChart2 className="mr-2 h-4 w-4" />
                            Regenerate Schemas
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => handleProjectShare(project)}>
                            <Globe className="mr-2 h-4 w-4" />
                            Share Project
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col justify-between">
                  <div className="space-y-4">
                    <p className="text-sm text-muted-foreground line-clamp-3">
                      {project.description || "No description provided"}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {/* Connexions Badge */}
                      <Badge
                        className={`flex items-center gap-1.5 px-2 py-1 text-xs rounded-md font-medium h-7
                          ${project.totalConnections === 0
                            ? 'bg-zinc-400 text-white'
                            : (project.validConnections || 0) === project.totalConnections
                              ? 'bg-green-500 text-white'
                              : (project.validConnections || 0) === 0
                                ? 'bg-red-500 text-white'
                                : 'bg-yellow-500 text-white'}
                        `}
                      >
                        <Database size={15} strokeWidth={2.2}/>
                        <span>
                          {project.totalConnections === 0
                            ? '0'
                            : `${project.validConnections || 0}/${project.totalConnections}`
                          }
                        </span>
                        Connexions
                        {project.totalConnections > 0 && (project.validConnections || 0) === project.totalConnections && (
                          <Check size={15} strokeWidth={2.2}/>
                        )}
                        {project.totalConnections > 0 && (project.validConnections || 0) < project.totalConnections && (project.validConnections || 0) > 0 && (
                          <TriangleAlert size={15} strokeWidth={2.2} />
                        )}
                        {project.totalConnections > 0 && (project.validConnections || 0) === 0 && (
                          <TriangleAlert size={15} strokeWidth={2.2} />
                        )}
                      </Badge>
                      {/* Schémas Badge */}
                      <Badge
                        className={`flex items-center gap-1.5 px-2 py-1 text-xs rounded-md font-medium h-7
                          ${(project as any).totalSchemas === 0
                            ? 'bg-zinc-400 text-white'
                            : (project as any).validSchemas === (project as any).totalSchemas
                              ? 'bg-green-500 text-white'
                              : (project as any).validSchemas === 0
                                ? 'bg-red-500 text-white'
                                : 'bg-yellow-500 text-white'}
                        `}
                      >
                        <BarChart2 size={15} strokeWidth={2.2}/>
                        <span>
                          {(project as any).totalSchemas === 0
                            ? '0'
                            : `${(project as any).validSchemas || 0}/${(project as any).totalSchemas || 0}`
                          }
                        </span>
                        Schémas
                        {(project as any).totalSchemas > 0 && (project as any).validSchemas === (project as any).totalSchemas && (
                          <Check size={15} strokeWidth={2.2}/>
                        )}
                        {(project as any).totalSchemas > 0 && (project as any).validSchemas < (project as any).totalSchemas && (project as any).validSchemas > 0 && (
                          <TriangleAlert size={15} strokeWidth={2.2} />
                        )}
                        {(project as any).totalSchemas > 0 && (project as any).validSchemas === 0 && (
                          <TriangleAlert size={15} strokeWidth={2.2} />
                        )}
                      </Badge>
                      {/* Widgets Badge */}
                      <Badge
                        className="flex items-center gap-1.5 px-2 py-1 text-xs rounded-md font-medium h-7 bg-blue-500 text-white"
                      >
                        <Star size={15} strokeWidth={2.2}/>
                        <span>{(project as any).widgetCount || 0}</span>
                        Widgets
                      </Badge>
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-4 border-t">
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full"
                      disabled={isLoadingProjectId === project.id}
                      onClick={async () => {
                        setIsLoadingProjectId(project.id);
                        // Petite pause pour montrer le spinner si navigation très rapide
                        await new Promise(res => setTimeout(res, 200));
                        router.push(`/projects/${project.id}/dashboard`);
                      }}
                    >
                      <BarChart2 className="mr-2 h-4 w-4" />
                      Open Dashboard
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
        {/* Create Project Dialog */}
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>{t("create_new_project")}</DialogTitle>
            </DialogHeader>
            <ProjectForm onSuccess={closeCreateDialog} />
          </DialogContent>
        </Dialog>
        {/* Edit Project Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>{t("edit_project")}</DialogTitle>
            </DialogHeader>
            {editingProjectData && (
              <ProjectForm
                onSuccess={closeEditDialog}
                initialData={editingProjectData}
                mode="edit"
              />
            )}
          </DialogContent>
        </Dialog>
        {/* Delete Project Dialog */}
        <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
          <DialogContent className="sm:max-w-[400px]">
            <DialogHeader>
              <DialogTitle>{t("delete_project")}</DialogTitle>
            </DialogHeader>
            <div className="py-4">{t("confirm_delete_project_description")}</div>
            {deletingProject && (
              <div className="mb-4">
                <Input
                  placeholder={deletingProject.title}
                  value={deleteInput}
                  onChange={(e) => setDeleteInput(e.target.value)}
                  autoFocus
                />
                <div className="text-xs text-muted-foreground mt-2">
                  {t("confirm_delete_project")}: <span className="font-mono bg-muted px-2 py-1 rounded font-semibold text-destructive">{deletingProject.title}</span>
                </div>
              </div>
            )}
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={closeDeleteDialog}>{t("cancel")}</Button>
              <Button
                variant="destructive"
                disabled={!deletingProject || deleteInput !== deletingProject.title}
                onClick={async () => {
                  if (deletingProject && deleteInput === deletingProject.title) {
                    await handleProjectDelete(deletingProject.id);
                    closeDeleteDialog();
                    setDeleteInput("");
                  }
                }}
              >
                {t("delete")}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}