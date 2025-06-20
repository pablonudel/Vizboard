"use client"

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";

interface DeleteProjectDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  projectTitle: string;
  isDeleting?: boolean;
}

export function DeleteProjectDialog({ 
  isOpen, 
  onClose, 
  onConfirm, 
  projectTitle, 
  isDeleting = false 
}: DeleteProjectDialogProps) {
  const [inputValue, setInputValue] = useState("");
  
  const isConfirmDisabled = inputValue !== projectTitle || isDeleting;

  const handleConfirm = () => {
    if (inputValue === projectTitle) {
      onConfirm();
      setInputValue(""); // Reset input
    }
  };

  const handleClose = () => {
    setInputValue(""); // Reset input when closing
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-destructive">Delete Project</DialogTitle>
          <DialogDescription>
            This action cannot be undone. This will permanently delete 
            <span className="font-semibold"> &ldquo;{projectTitle}&rdquo;</span>, 
            all its widgets, and database connections.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          <div>
            <Label htmlFor="confirm-input" className="text-sm font-medium">
              To confirm deletion, type <span className="font-mono bg-muted px-2 py-1 rounded font-semibold text-destructive">{projectTitle}</span> below:
            </Label>
            <Input
              id="confirm-input"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={`Type ${projectTitle} to confirm`}
              className="mt-2"
              disabled={isDeleting}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose} disabled={isDeleting}>
            Cancel
          </Button>
          <Button 
            variant="destructive" 
            onClick={handleConfirm} 
            disabled={isConfirmDisabled}
          >
            {isDeleting ? "Deleting..." : "Delete Project"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
