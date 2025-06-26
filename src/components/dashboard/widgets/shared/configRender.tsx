'use client';

import { DataTableConfig } from '@/components/dashboard/widgets/datatable/datatableConfig';
import IntegratedDatatableConfigDialog from '@/components/dashboard/widgets/integratedDatatable/integratedDatatableConfigDialog';
import { DialogMode } from '@/store/dashboard/widgetDialogStore';
import { SelectedItem } from '@/types/widgets';
import { Widget } from '@prisma/client';
import { ChartConfigComponent } from '@/components/dashboard/widgets/charts/chartConfig';

interface ConfigRendererProps {
  selectedItem: SelectedItem;
  mode: DialogMode;
  editingWidget: Widget | null;
  editingWidgetId: string | null;
  onClose: () => void;
  isDialogOpen?: boolean;
}

export const ConfigRenderer: React.FC<ConfigRendererProps> = ({ 
  selectedItem, 
  mode,
  editingWidget,
  editingWidgetId,
  onClose,
  isDialogOpen
}) => {

  const renderConfig = () => {
    // Create a unique key based on the widget being edited and dialog state
    const componentKey = editingWidget ? `edit-${editingWidget.id}` : `create-${selectedItem.type}-${selectedItem.subtype || 'default'}`;
    
    switch (selectedItem.type) {
      case "DataTable":
        return (
          <DataTableConfig 
            key={componentKey}
            mode={mode}
            editingWidget={editingWidget}
            editingWidgetId={editingWidgetId}
            onClose={onClose}
            isDialogOpen={isDialogOpen}
          />
        );
      case "Integrated DataTable":
        return (
          <IntegratedDatatableConfigDialog
            key={componentKey}
            mode={mode}
            editingWidget={editingWidget}
            editingWidgetId={editingWidgetId}
            onClose={onClose}
            isDialogOpen={isDialogOpen}
          />
        );

      case 'Charts': {
        // Determinar chartType: si estamos editando, usar el del widget, si no, usar el del menú
        let chartType: 'Bar' | 'Line' | 'Area' | 'Pie' = 'Bar';
        if (
          mode === 'edit' &&
          editingWidget &&
          editingWidget.configs &&
          typeof (editingWidget.configs as { chartType?: string }).chartType === 'string'
        ) {
          const ct = (editingWidget.configs as { chartType?: string }).chartType;
          if (['Bar', 'Line', 'Area', 'Pie'].includes(ct!)) {
            chartType = ct as 'Bar' | 'Line' | 'Area' | 'Pie';
          }
        } else if (selectedItem.subtype && ['Bar', 'Line', 'Area', 'Pie'].includes(selectedItem.subtype)) {
          chartType = selectedItem.subtype as 'Bar' | 'Line' | 'Area' | 'Pie';
        }
        return (
          <ChartConfigComponent
            key={componentKey}
            mode={mode}
            editingWidget={editingWidget}
            editingWidgetId={editingWidgetId}
            onClose={onClose}
            isDialogOpen={isDialogOpen}
            chartType={chartType}
          />
        );
      }

      // case "Graph":
      //   return (
      //     <GraphConfig 
      //       key={componentKey}
      //       subtype={selectedItem.subtype || ""}
      //       mode={mode}
      //       editingWidget={editingWidget}
      //       onConfigChange={handleConfigChange}
      //     />
      //   );
      
      // case "Title":
      //   return <TitleConfig key={componentKey} mode={mode} editingWidget={editingWidget} onConfigChange={handleConfigChange} />;
      
      // case "Text":
      //   return <TextConfig key={componentKey} mode={mode} editingWidget={editingWidget} onConfigChange={handleConfigChange} />;
      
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