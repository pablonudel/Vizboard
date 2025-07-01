import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
import { EllipsisVertical } from "lucide-react";
import { useState } from "react";
import { ShareProjectDialog } from "../dialogs/shareProjectDialog";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, Eye, EyeOff, BarChart2, Database, Edit, Trash2 } from "lucide-react";

export function ProjectDropdownMenu({
  onEdit,
  onRevalidate,
  onRegenerateSchemas,
  onDelete,
  isRegeneratingSchemas,
  validConnections,
  project,
  onPublicChange,
  onRegeneratePublicId,
  dialogOpen,
  setDialogOpen
}: {
  onEdit: () => void;
  onRevalidate: () => void;
  onRegenerateSchemas: () => void;
  onDelete: () => void;
  isRegeneratingSchemas: boolean;
  validConnections: number;
  project: { id: string; isPublic: boolean; idPublic?: string | null };
  onPublicChange: (isPublic: boolean) => Promise<void>;
  onRegeneratePublicId: () => Promise<void>;
  dialogOpen?: boolean;
  setDialogOpen?: (open: boolean) => void;
}) {
  // Permitir control externo del dialog, pero fallback a estado local
  const [internalDialogOpen, setInternalDialogOpen] = useState(false);
  const dialogOpenFinal = typeof dialogOpen === 'boolean' ? dialogOpen : internalDialogOpen;
  const setDialogOpenFinal = setDialogOpen || setInternalDialogOpen;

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

  // El valor de isPublic siempre viene de props.project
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
    setTimeout(() => setDialogOpenFinal(true), 0);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="h-8 w-8">
          <MoreHorizontal className="h-4 w-4" />
          <span className="sr-only">Open menu</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end">
        <DropdownMenuItem
          className={`font-semibold px-2 py-2 rounded transition-colors focus:outline-none focus:ring-0 focus:ring-offset-0 mb-2
            ${project.isPublic
              ? 'bg-green-700 hover:bg-green-800 text-white'
              : 'bg-orange-700 hover:bg-orange-800 text-white'}
          `}
          onClick={handleShareMenuItem}
          disabled={validConnections === 0}
        >
          <span className="flex items-center gap-2 flex-1">
            {project.isPublic ? <Eye/> : <EyeOff/>}
            {project.isPublic ? 'Make Private' : 'Make Public'}
          </span>
          <span className={`text-xs font-bold uppercase opacity-80 ml-2`}>{project.isPublic ? 'PUBLIC' : 'PRIVATE'}</span>
        </DropdownMenuItem>
        <ShareProjectDialog
          open={dialogOpenFinal}
          setOpen={setDialogOpenFinal}
          project={project}
          loading={loading}
          handleSwitch={handleSwitch}
          handleCopy={handleCopy}
          copySuccess={copySuccess}
          publicUrl={publicUrl}
          onRegeneratePublicId={onRegeneratePublicId}
        />
        <DropdownMenuItem onClick={onEdit}>
          <Edit className="mr-2 h-4 w-4" />
          Edit Project
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onRevalidate}>
          <Database className="mr-2 h-4 w-4" />
          Check DB Connections
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={onRegenerateSchemas}
          disabled={isRegeneratingSchemas || validConnections === 0}
        >
          <BarChart2 className="mr-2 h-4 w-4" />
          {isRegeneratingSchemas ? "Regenerating..." : "Regenerate Schemas"}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={onDelete} className="text-destructive">
          <Trash2 className="mr-2 h-4 w-4" />
          Delete project
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}