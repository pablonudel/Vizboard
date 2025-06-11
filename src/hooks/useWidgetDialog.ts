'use client';

import { SelectedItem } from '@/types/widgets';
import { useEffect, useState } from 'react';

export const useWidgetDialog = () => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<SelectedItem | null>(null);

  const handleItemClick = (type: string, subtype?: string) => {
    setSelectedItem({ type, subtype });
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
  };

  useEffect(() => {
    if (!isDialogOpen) {
      const timeout = setTimeout(() => setSelectedItem(null), 200);
      return () => clearTimeout(timeout);
    }
  }, [isDialogOpen]);

  return {
    isDialogOpen,
    selectedItem,
    handleItemClick,
    closeDialog,
  };
};