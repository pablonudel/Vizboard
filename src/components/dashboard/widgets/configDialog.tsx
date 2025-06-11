'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { SelectedItem } from '@/types/widgets';
import React from 'react';
import { ConfigRenderer } from './configRender';

interface ConfigDialogProps {
  isOpen: boolean;
  selectedItem: SelectedItem | null;
  onClose: () => void;
}

export const ConfigDialog: React.FC<ConfigDialogProps> = ({
  isOpen,
  selectedItem,
  onClose,
}) => {
  if (!selectedItem) return null;

  const getDialogTitle = () => {
    if (selectedItem.subtype) {
      return `${selectedItem.type} - ${selectedItem.subtype} Widget Settings`;
    }
    return `${selectedItem.type} Widget Settings`;
  };

  // Get the dashboard-root container for the Dialog portal
  const container =
    typeof window !== 'undefined'
      ? document.getElementById('dashboard-root') || undefined
      : undefined;

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      container={container}
    >
      <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{getDialogTitle()}</DialogTitle>
        </DialogHeader>
        <ConfigRenderer selectedItem={selectedItem} onClose={onClose} />
      </DialogContent>
    </Dialog>
  );
};