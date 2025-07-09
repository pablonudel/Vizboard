"use client";

import * as React from "react";
import { Folder, BarChart, LineChart, PieChart, Table, Database, FileText, type LucideIcon } from "lucide-react";
import { useLanguage } from "@/contexts/language-context";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface EditVisualizationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  visualizationName: string;
  currentIcon: string;
  onSave: (name: string, icon: LucideIcon) => void;
}

interface IconOption {
  name: string;
  component: LucideIcon;
}

// Define icon mapping
const iconMap: Record<string, LucideIcon> = {
  Folder,
  BarChart,
  LineChart,
  PieChart,
  Table,
  Database,
  FileText,
};

const icons: IconOption[] = [
  { name: "Folder", component: Folder },
  { name: "BarChart", component: BarChart },
  { name: "LineChart", component: LineChart },
  { name: "PieChart", component: PieChart },
  { name: "Table", component: Table },
  { name: "Database", component: Database },
  { name: "FileText", component: FileText },
];

export function EditVisualizationDialog({
  open,
  onOpenChange,
  visualizationName,
  currentIcon,
  onSave,
}: EditVisualizationDialogProps) {
  const { t } = useLanguage();
  const [name, setName] = React.useState(visualizationName);
  const [selectedIcon, setSelectedIcon] = React.useState<IconOption>(icons.find(icon => icon.name === currentIcon) || icons[0]);

  React.useEffect(() => {
    setName(visualizationName);
    setSelectedIcon(icons.find(icon => icon.name === currentIcon) || icons[0]);
  }, [visualizationName, currentIcon]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onSave(name.trim(), selectedIcon.component);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>{t('edit_visualization')}</DialogTitle>
            <DialogDescription>
              {t('edit_visualization_description')}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">
                {t('visualization_name')}
              </Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="col-span-3"
                placeholder={t('edit_visualization_placeholder')}
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="icon" className="text-right">
                {t('visualization_type')}
              </Label>
              <Select
                value={selectedIcon.name}
                onValueChange={(value: string) => {
                  const icon = icons.find((i) => i.name === value);
                  if (icon) setSelectedIcon(icon);
                }}
              >
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Select an icon" />
                </SelectTrigger>
                <SelectContent>
                  {icons.map((icon) => (
                    <SelectItem key={icon.name} value={icon.name}>
                      <div className="flex items-center gap-2">
                        <icon.component className="h-4 w-4" />
                        <span>{icon.name}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button type="submit">{t('save_changes')}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
} 