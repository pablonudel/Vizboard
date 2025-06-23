import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
import { EllipsisVertical } from "lucide-react";

export function ProjectDropdownMenu({
  onEdit,
  onShare,
  onRevalidate,
  onRegenerateSchemas,
  onDelete,
  isRegeneratingSchemas,
  validConnections
}: {
  onEdit: () => void;
  onShare: () => void;
  onRevalidate: () => void;
  onRegenerateSchemas: () => void;
  onDelete: () => void;
  isRegeneratingSchemas: boolean;
  validConnections: number;
}) {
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
          onClick={onShare}
          disabled={validConnections === 0}
          className={validConnections === 0 ? "opacity-50 cursor-not-allowed" : ""}
        >
          Share Project
        </DropdownMenuItem>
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