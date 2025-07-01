import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

interface ShareProjectDialogProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  project: { isPublic: boolean };
  loading: boolean;
  handleSwitch: (checked: boolean) => void;
  handleCopy: () => void;
  copySuccess: boolean;
  publicUrl: string;
  onRegeneratePublicId: () => void;
}

export function ShareProjectDialog({
  open,
  setOpen,
  project,
  loading,
  handleSwitch,
  handleCopy,
  copySuccess,
  publicUrl,
  onRegeneratePublicId,
}: ShareProjectDialogProps) {
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Share Project Dashboard</DialogTitle>
        </DialogHeader>
        <div className="flex items-center gap-2 py-2">
          <span>Public Dashboard</span>
          <Switch
            checked={project.isPublic}
            onCheckedChange={(checked) => {
              if (!loading) handleSwitch(checked);
            }}
            className={loading ? "cursor-default" : ""}
          />
          {loading && <Loader2 className="animate-spin w-4 h-4 text-muted-foreground" />}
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
          <Button variant="ghost" onClick={() => setOpen(false)}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}