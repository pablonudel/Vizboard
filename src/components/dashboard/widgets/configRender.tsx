'use client';

import { DataTableConfig } from '@/components/dashboard/widgets/datatable/datatableConfig';
import { SelectedItem } from '@/types/widgets';

interface ConfigRendererProps {
  selectedItem: SelectedItem;
  onClose: () => void;
}

export const ConfigRenderer: React.FC<ConfigRendererProps> = ({ 
  selectedItem, 
  onClose 
}) => {

  const renderConfig = () => {
    switch (selectedItem.type) {
      case "DataTable":
        return <DataTableConfig onClose={onClose} />;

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
        return <div>Settings not available</div>;
    }
  };

  return (
    <div className="space-y-4">
      {renderConfig()}
    </div>
  );
};