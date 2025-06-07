'use client';

import { Checkbox } from '@/components/ui/checkbox';
import { Label } from "@/components/ui/label";
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { useProjectStore } from '@/lib/store/projectStore';
import React from 'react';

interface DataTableConfigProps {
  onConfigChange: (config: unknown) => void;
}

export const DataTableConfig: React.FC<DataTableConfigProps> = ({ onConfigChange }) => {
  const dbSchema = useProjectStore((state) => state.projectData?.dbSchema);
  const tables = dbSchema ? Object.keys(dbSchema) : [];


  return (
    <div className='space-y-3'>
      <p>Select available tables</p>
      <ScrollArea className={`w-full bg-sidebar rounded-md ${tables.length > 4 && 'pb-6'}`}>
        <div className='space-y-3 p-6 max-h-48'>
          {tables.map((table, index) => (
            <div key={index} className='space-y-3'>
              {index !== 0 && <Separator/>}
              <div  className='flex gap-3'>
                <Checkbox id={table} onChange={(e) => onConfigChange({ showExport: e.target.checked })}/>
                <Label htmlFor={table}>{table.toUpperCase()}</Label>
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
};