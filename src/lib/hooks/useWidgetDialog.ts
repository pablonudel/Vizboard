'use client';

import { SelectedItem } from '@/types/widgets';
import { useState } from 'react';

export const useWidgetDialog = () => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<SelectedItem | null>(null);

  const handleItemClick = (type: string, subtype?: string) => {
    setSelectedItem({ type, subtype });
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setSelectedItem(null);
  };

  const handleSave = (configData: unknown) => {
    console.log('Configuración guardada:', { selectedItem, configData });
    // Aquí puedes agregar la lógica de guardado (API calls, etc.)
    closeDialog();
  };

  return {
    isDialogOpen,
    selectedItem,
    handleItemClick,
    closeDialog,
    handleSave,
  };
};