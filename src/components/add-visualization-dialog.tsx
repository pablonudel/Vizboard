"use client"

import * as React from "react"
import { Folder, BarChart, LineChart, PieChart, Table, Database, FileText, type LucideIcon } from "lucide-react"
import { useLanguage } from "@/contexts/language-context"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface AddVisualizationDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onAdd: (name: string, icon: LucideIcon) => void
}

interface IconOption {
  name: string
  component: LucideIcon
}

const icons: IconOption[] = [
  { name: "Folder", component: Folder },
  { name: "BarChart", component: BarChart },
  { name: "LineChart", component: LineChart },
  { name: "PieChart", component: PieChart },
  { name: "Table", component: Table },
  { name: "Database", component: Database },
  { name: "FileText", component: FileText },
]

export function AddVisualizationDialog({
  open,
  onOpenChange,
  onAdd,
}: AddVisualizationDialogProps) {
  const { t } = useLanguage()
  const [name, setName] = React.useState("")
  const [selectedIcon, setSelectedIcon] = React.useState<IconOption>(icons[0])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (name.trim()) {
      onAdd(name.trim(), selectedIcon.component)
      setName("")
      setSelectedIcon(icons[0])
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>{t('add_visualization')}</DialogTitle>
            <DialogDescription>
              {t('add_visualization_description')}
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
                placeholder={t('add_visualization_description')}
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="icon" className="text-right">
                {t('visualization_type')}
              </Label>
              <Select
                value={selectedIcon.name}
                onValueChange={(value: string) => {
                  const icon = icons.find((i) => i.name === value)
                  if (icon) setSelectedIcon(icon)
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
            <Button type="submit">{t('add')}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
} 