"use client";

import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useLanguage } from "@/contexts/language-context";
import React from 'react';

interface DeleteVisualizationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  visualizationName: string;
  onConfirm: () => void;
}

export function DeleteVisualizationDialog({
  open,
  onOpenChange,
  visualizationName,
  onConfirm,
}: DeleteVisualizationDialogProps) {
  const { t } = useLanguage();

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t('delete_visualization')}</AlertDialogTitle>
          <AlertDialogDescription>
            {t('delete_visualization_confirm', { name: visualizationName })}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{t('cancel')}</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {t('delete')}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
