'use client';

import { DataTableConfig } from '@/components/dashboard/widgets/datatable/datatableConfig';
import { SelectedItem } from '@/types/widgets';
import React, { useState } from 'react';

interface ConfigRendererProps {
  selectedItem: SelectedItem;
  onSave: (config: unknown) => void;
  onCancel: () => void;
}

export const ConfigRenderer: React.FC<ConfigRendererProps> = ({ 
  selectedItem, 
  onSave, 
  onCancel 
}) => {
  const [config, setConfig] = useState({});

  const handleConfigChange = (newConfig: unknown) => {
    if (typeof newConfig === 'object' && newConfig !== null) {
      setConfig(prev => ({ ...prev, ...newConfig }));
    }
  };

  const renderConfig = () => {
    switch (selectedItem.type) {
      case "DataTable":
        return <DataTableConfig onConfigChange={handleConfigChange} />;
      
      // case "Graph":
      //   return (
      //     <GraphConfig 
      //       subtype={selectedItem.subtype || ""}
      //       onConfigChange={handleConfigChange}
      //     />
      //   );
      
      // case "Title":
      //   return <TitleConfig onConfigChange={handleConfigChange} />;
      
      // case "Text":
      //   return <TextConfig onConfigChange={handleConfigChange} />;
      
      default:
        return <div>Configuración no disponible</div>;
    }
  };

  return (
    <div className="space-y-4">
      {renderConfig()}
      {/* <div className="flex justify-end gap-2 pt-4">
        <button 
          className="px-4 py-2 border rounded hover:bg-gray-50" 
          onClick={onCancel}
        >
          Cancelar
        </button>
        <button 
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600" 
          onClick={() => onSave(config)}
        >
          Guardar
        </button>
      </div> */}
    </div>
  );
};