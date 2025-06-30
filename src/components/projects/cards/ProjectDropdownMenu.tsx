import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
import { EllipsisVertical } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { useState } from "react";

export function ProjectDropdownMenu({
  onEdit,
  onShare,
  onRevalidate,
  onRegenerateSchemas,
  onDelete,
  isRegeneratingSchemas,
  validConnections,
  project,
  onPublicChange,
  onRegeneratePublicId
}: {
  onEdit: () => void;
  onShare: () => void;
  onRevalidate: () => void;
  onRegenerateSchemas: () => void;
  onDelete: () => void;
  isRegeneratingSchemas: boolean;
  validConnections: number;
  project: { id: string; isPublic: boolean; idPublic?: string | null };
  onPublicChange: (isPublic: boolean) => Promise<void>;
  onRegeneratePublicId: () => Promise<void>;
}) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  // SSR safe: check typeof window
  const publicUrl = (project && project.idPublic && typeof window !== "undefined") ? `${window.location.origin}/public/${project.idPublic}` : "";

  if (!project) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <EllipsisVertical size={18}/>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-48" align="end">
          <DropdownMenuItem disabled>Loading project...</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  const handleSwitch = async (checked: boolean) => {
    setLoading(true);
    await onPublicChange(checked);
    setLoading(false);
  };

  const handleCopy = async () => {
    if (publicUrl) {
      await navigator.clipboard.writeText(publicUrl);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 1500);
    }
  };

  // Evitar que el DropdownMenu cierre antes de abrir el Dialog
  const handleShareMenuItem = (e: React.MouseEvent) => {
    e.preventDefault();
    setTimeout(() => setDialogOpen(true), 0);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <EllipsisVertical size={18}/>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-48" align="end">
        <DropdownMenuItem onClick={onEdit}>
          Edit Project
        </DropdownMenuItem>
        <DropdownMenuItem
          disabled={validConnections === 0}
          className={validConnections === 0 ? "opacity-50 cursor-not-allowed" : ""}
          onClick={handleShareMenuItem}
        >
          Share Project
        </DropdownMenuItem>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Share Project Dashboard</DialogTitle>
            </DialogHeader>
            <div className="flex items-center gap-2 py-2">
              <span>Public Dashboard</span>
              <Switch checked={project.isPublic} onCheckedChange={handleSwitch} disabled={loading} />
              <span className="text-xs text-muted-foreground">{project.isPublic ? "Enabled" : "Disabled"}</span>
            </div>
            {project.isPublic && (
              <div className="flex flex-col gap-2 mt-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs">Public Link:</span>
                  <span className="truncate text-xs font-mono bg-muted px-2 py-1 rounded">{publicUrl}</span>
                  <Button size="sm" variant="outline" onClick={handleCopy}>{copySuccess ? "Copied!" : "Copy"}</Button>
                </div>
                <Button size="sm" variant="secondary" onClick={onRegeneratePublicId}>
                  Regenerate Link
                </Button>
              </div>
            )}
            <DialogFooter>
              <Button variant="ghost" onClick={() => setDialogOpen(false)}>Close</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={onRevalidate}>
          Check DB Connections
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={onRegenerateSchemas}
          disabled={isRegeneratingSchemas || validConnections === 0}
        >
          {isRegeneratingSchemas ? "Regenerating..." : "Regenerate Schemas"}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={onDelete} className="text-destructive">
          Delete project
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}