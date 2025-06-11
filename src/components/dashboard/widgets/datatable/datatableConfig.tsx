'use client';

import { upsertWidgetAction } from "@/app/actions/dashboard/upsertWidget";
import { revalidateProjectWidgets } from '@/hooks/useProjectWidgets';
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useProjectData } from "@/components/providers/ProjectDataProvider";
import React, { useEffect, useState } from 'react';

interface DataTableConfigProps {
  widgetId?: string;
  onClose: () => void;
}

export const DataTableConfig: React.FC<DataTableConfigProps> = ({ widgetId, onClose }) => {
  const projectData = useProjectData();
  const dbSchema = projectData?.dbSchema;
  const widgets = projectData?.widgets;
  const projectId = projectData?.id;
  const tables = (dbSchema ? Object.keys(dbSchema) : []).sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));

  const [selectedTables, setSelectedTables] = useState<string[]>([]);
  const [description, setDescription] = useState("");

  useEffect(() => {
    if (widgetId) {
      const widget = widgets?.find((w) => w.id === widgetId)
      const configTables = widget ? Object.keys(widget.configs ?? {}) : []
      setSelectedTables(configTables)
      setDescription(widget?.description ?? "")
    }
  }, [widgetId, widgets])

  const handleAllTables = (checked: boolean) => {
    if (checked) {
      setSelectedTables(tables);
    } else {
      setSelectedTables([]);
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const configs = { tables: selectedTables };
    if (!projectId) {
      throw new Error("No projectId found");
    }
    const widgetData = {
      projectId,
      type: "datatable",
      title: "Datatable",
      description,
      order: widgets?.length ?? 0,
      configs,
    };
    await upsertWidgetAction(widgetData, widgetId);
    await revalidateProjectWidgets(projectId); // SWR revalidate after add/update
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className='space-y-6'>
      <div className="space-y-3">
        <Label>Description</Label>
        <Textarea
          placeholder="Optional"
          value={description}
          onChange={e => setDescription(e.target.value)}
        />
      </div>
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label>Add tables *</Label>
          { tables.length > 1 &&
            <div  className='flex gap-3'>
              <Switch id="all" onCheckedChange={handleAllTables}/>
              <Label htmlFor="all">Add all tables</Label>
            </div>
          }
        </div>
        <ScrollArea className={`w-full bg-sidebar rounded-md ${tables.length > 4 && 'pb-6'}`}>
          <div className='space-y-3 p-6 max-h-48'>
            {tables.map((table, index) => (
              <div key={index} className='space-y-3'>
                {index !== 0 && <Separator/>}
                <div  className='flex gap-3'>
                <Switch
                  id={table}
                  checked={selectedTables.includes(table)}
                  onCheckedChange={(checked) => {
                    setSelectedTables((prev) =>
                      checked
                        ? [...prev, table]
                        : prev.filter((t) => t !== table)
                    );
                    
                  }}
                />
                  <Label htmlFor={table}>{table.toUpperCase()}</Label>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </div>
      <div className="space-x-3">
        <Button variant="secondary" type="button" onClick={onClose}>Cancel</Button>
        <Button type="submit" disabled={selectedTables.length === 0}>{widgetId ? "Update Datatable" : "Add Datatable"}</Button>
      </div>
    </form>
  );
};