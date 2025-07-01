"use client"

import React, { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Trash2, AlertTriangle, RefreshCw } from "lucide-react";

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
          <DialogTitle className="flex items-center gap-2 text-destructive">
            <Trash2 className="h-5 w-5" />
            Delete Project
          </DialogTitle>
          <DialogDescription>
            This action cannot be undone. This will permanently delete the project and all its associated data.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              <strong>Warning:</strong> This will permanently delete 
              <span className="font-semibold"> &ldquo;{projectTitle}&rdquo;</span>, 
              all its widgets, and database connections. This action cannot be undone.
            </AlertDescription>
          </Alert>
          
          <div className="rounded-lg border bg-muted/50 p-4">
            <h4 className="font-medium mb-2">Project Details</h4>
            <div className="space-y-1 text-sm text-muted-foreground">
              <div><strong>Name:</strong> {projectTitle}</div>
              <div><strong>Action:</strong> Permanent deletion</div>
              <div><strong>Impact:</strong> All widgets and connections will be lost</div>
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="confirm-input" className="text-sm font-medium">
              To confirm deletion, type <span className="font-mono bg-muted px-2 py-1 rounded font-semibold text-destructive">{projectTitle}</span> below:
            </Label>
            <Input
              id="confirm-input"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={`Type ${projectTitle} to confirm`}
              className="font-mono"
              disabled={isDeleting}
              autoComplete="off"
            />
          </div>
        </div>
        
        <DialogFooter>
          <Button 
            variant="outline" 
            onClick={handleClose} 
            disabled={isDeleting}
          >
            Cancel
          </Button>
          <Button 
            variant="destructive" 
            onClick={handleConfirm}
            disabled={isConfirmDisabled}
            className="min-w-[120px]"
          >
            {isDeleting ? (
              <>
                <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                Deleting...
              </>
            ) : (
              <>
                <Trash2 className="mr-2 h-4 w-4" />
                Delete Project
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
