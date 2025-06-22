'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useDialogActions, useDialogState, useEditingWidget } from '@/store/dashboard/widgetDialogStore';
import React from 'react';
import { ConfigRenderer } from './configRender';

export const ConfigDialog: React.FC = () => {
  const { isDialogOpen, mode, selectedItem } = useDialogState();
  const { editingWidget } = useEditingWidget();
  const { closeDialog } = useDialogActions();

  if (!selectedItem) return null;

  const getDialogTitle = () => {
    const isEditing = mode === 'edit';
    const baseTitle = selectedItem.subtype 
      ? `${selectedItem.type} - ${selectedItem.subtype}` 
      : selectedItem.type;
    
    return `${isEditing ? 'Edit' : 'Create'} ${baseTitle} Widget`;
  };

  return (
    <Dialog
      open={isDialogOpen}
      onOpenChange={(open) => {
        if (!open) closeDialog();
      }}
    >
      <DialogContent
        className="max-w-md max-h-[80vh] overflow-y-auto"
        description="Widget configuration dialog."
      >
        <DialogHeader>
          <DialogTitle>{getDialogTitle()}</DialogTitle>
        </DialogHeader>
        
        <ConfigRenderer
          selectedItem={selectedItem}
          mode={mode}
          editingWidget={editingWidget}
          editingWidgetId={editingWidget?.id || null}
          onClose={closeDialog}
          isDialogOpen={isDialogOpen}
        />
      </DialogContent>
    </Dialog>
  );
};