"use client"

import {
  Folder,
  MoreHorizontal,
  Trash2,
  BarChart,
  LineChart,
  PieChart,
  Table,
  Database,
  FileText,
  type LucideIcon,
  Settings,
  Forward,
  Check,
  ListOrdered,
  Plus,
} from "lucide-react"
import { useState, useEffect, useCallback, useMemo } from "react"
import React from "react"
import { toast } from "sonner"

import { SortableContext, verticalListSortingStrategy, useSortable, arrayMove } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { v4 as uuidv4 } from 'uuid';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"
import { AddVisualizationDialog } from "./add-visualization-dialog"
import { DeleteVisualizationDialog } from "./delete-visualization-dialog"
import { EditVisualizationDialog } from "./edit-visualization-dialog"
import { useLanguage } from "@/contexts/language-context"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

interface Visualization {
  name: string
  url: string
  icon: string
  id: string;
  uid: string;
}

interface NavVisualizationsProps {
  visualizations: Visualization[];
  onAddVisualization: (name: string, icon: string) => void;
  onDeleteVisualization: (id: string) => void;
  onEditVisualization: (id: string, name: string, icon: string) => void;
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
}

// Memoize the SortableContext to prevent unnecessary re-renders
const MemoizedSortableContext = React.memo(SortableContext);

export function NavVisualizations({
  visualizations,
  onAddVisualization,
  onDeleteVisualization,
  onEditVisualization,
}: NavVisualizationsProps) {
  // 1. Context hooks
  const { t } = useLanguage()

  // 2. State hooks
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [visualizationToDeleteId, setVisualizationToDeleteId] = useState<string | null>(null)
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [visualizationToEdit, setVisualizationToEdit] = useState<Visualization | null>(null)
  const [isClient, setIsClient] = useState(false)
  const [openAddDialog, setOpenAddDialog] = useState(false)
  const [isEditingOrder, setIsEditingOrder] = useState(false)

  // 3. Effect hooks
  useEffect(() => {
    setIsClient(true)
  }, [])

  // 4. Memoized values
  const sortableItems = useMemo(() => visualizations.map(item => item.id), [visualizations]);

  const getIconComponent = useMemo(() => (iconName: string): LucideIcon => {
    return iconMap[iconName] || Folder
  }, []);

  // 5. Event handlers
  const handleAddVisualization = useCallback((name: string, icon: LucideIcon) => {
    const iconName = Object.entries(iconMap).find(([_, component]) => component === icon)?.[0] || "Folder";
    onAddVisualization(name, iconName);
    setOpenAddDialog(false);
    toast.success(t('visualization_added_title'), {
      description: t('visualization_created', { name })
    });
  }, [onAddVisualization, t]);

  const handleDeleteVisualization = useCallback(() => {
    if (visualizationToDeleteId) {
      const visualizationToDelete = visualizations.find(v => v.id === visualizationToDeleteId);
      onDeleteVisualization(visualizationToDeleteId);
      setVisualizationToDeleteId(null)
      setDeleteDialogOpen(false)
      toast.success(t('visualization_deleted_title'), {
        description: t('visualization_deleted', { name: visualizationToDelete?.name || '' })
      });
    }
  }, [visualizationToDeleteId, visualizations, onDeleteVisualization, t]);

  const handleEditVisualization = useCallback((name: string, icon: LucideIcon) => {
    if (visualizationToEdit) {
      const oldName = visualizationToEdit.name;
      const iconName = Object.entries(iconMap).find(([_, component]) => component === icon)?.[0] || "Folder";
      onEditVisualization(visualizationToEdit.id, name, iconName);
      setVisualizationToEdit(null)
      setEditDialogOpen(false)
      toast.success(t('visualization_updated_title'), {
        description: t('visualization_updated', { name: oldName, newName: name })
      });
    }
  }, [visualizationToEdit, onEditVisualization, t]);

  const handleCopyLink = useCallback((url: string, name: string) => {
    navigator.clipboard.writeText(url);
    toast.success(t('link_copied_title'), {
      description: t('link_copied_description', { name })
    });
  }, [t]);

  const openDeleteDialog = useCallback((visualizationId: string) => {
    setVisualizationToDeleteId(visualizationId)
    setDeleteDialogOpen(true)
  }, []);

  const openEditDialog = useCallback((visualization: Visualization) => {
    setVisualizationToEdit(visualization)
    setEditDialogOpen(true)
  }, []);

  const handleDeleteDialogOpenChange = useCallback((open: boolean) => {
    setDeleteDialogOpen(open)
    if (!open) {
      setVisualizationToDeleteId(null)
    }
  }, []);

  const handleEditDialogOpenChange = useCallback((open: boolean) => {
    setEditDialogOpen(open)
    if (!open) {
      setVisualizationToEdit(null)
    }
  }, []);

  // Don't render anything until we're on the client
  if (!isClient) {
    return (
      <SidebarGroup>
        <div className="flex items-center justify-between px-2">
          <SidebarGroupLabel>Visualizations</SidebarGroupLabel>
        </div>
        <SidebarMenu>
          {visualizations.map((item) => (
            <SidebarMenuItem key={item.name}>
              <SidebarMenuButton asChild tooltip={item.name}>
                <a href={item.url}>
                  {React.createElement(getIconComponent(item.icon), { className: "h-4 w-4" })}
                  <span>{item.name}</span>
                </a>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroup>
    )
  }

  return (
    <SidebarGroup>
      <div className="flex items-center justify-between px-2">
        <SidebarGroupLabel>{t('visualizations')}</SidebarGroupLabel>
        <div className="flex items-center gap-1">
           <Tooltip>
             <TooltipTrigger asChild>
               <Button
                 variant="ghost"
                 size="icon"
                 onClick={() => setIsEditingOrder(!isEditingOrder)}
                 className=""
               >
                 {isEditingOrder ? <Check className="h-4 w-4" /> : <ListOrdered className="h-4 w-4" />}
               </Button>
             </TooltipTrigger>
             <TooltipContent>{isEditingOrder ? t('done_editing_tooltip') : t('edit_order_tooltip')}</TooltipContent>
           </Tooltip>
           <Tooltip>
             <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" onClick={() => setOpenAddDialog(true)}>
                   <Plus className="h-4 w-4" />
                </Button>
             </TooltipTrigger>
             <TooltipContent>{t('add_visualization_button_tooltip')}</TooltipContent>
           </Tooltip>
         </div>
      </div>
      <MemoizedSortableContext items={sortableItems} strategy={verticalListSortingStrategy}>
        <SidebarMenu>
          {visualizations.map((item) => (
            <SortableItem
              key={item.id}
              id={item.id}
              item={item}
              getIconComponent={getIconComponent}
              onEdit={openEditDialog}
              onCopyLink={handleCopyLink}
              onDelete={openDeleteDialog}
              isEditingOrder={isEditingOrder}
            />
          ))}
        </SidebarMenu>
      </MemoizedSortableContext>
      <DeleteVisualizationDialog
        open={deleteDialogOpen}
        onOpenChange={handleDeleteDialogOpenChange}
        visualizationName={visualizations.find(p => p.id === visualizationToDeleteId)?.name || ''}
        onConfirm={handleDeleteVisualization}
      />
      <EditVisualizationDialog
        open={editDialogOpen}
        onOpenChange={handleEditDialogOpenChange}
        visualizationName={visualizationToEdit?.name || ''}
        currentIcon={visualizationToEdit?.icon || ''}
        onSave={handleEditVisualization}
      />
      <AddVisualizationDialog
        open={openAddDialog}
        onOpenChange={setOpenAddDialog}
        onAdd={handleAddVisualization}
      />
    </SidebarGroup>
  )
}

interface SortableItemProps {
  id: string;
  item: Visualization;
  getIconComponent: (iconName: string) => LucideIcon;
  onEdit: (item: Visualization) => void;
  onCopyLink: (url: string, name: string) => void;
  onDelete: (id: string) => void;
  isEditingOrder: boolean;
}

function SortableItem({
  id,
  item,
  getIconComponent,
  onEdit,
  onCopyLink,
  onDelete,
  isEditingOrder
}: SortableItemProps) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id,
    disabled: !isEditingOrder,
    data: { // Add data to the draggable item
      type: 'visualization',
    }
  });
  const { t } = useLanguage();

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 1000 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      className=""
    >
      <SidebarMenuItem>
        <div className="flex w-full items-center">
          <div ref={setActivatorNodeRef} {...(isEditingOrder ? listeners : {})} style={{ cursor: isEditingOrder ? (isDragging ? 'grabbing' : 'grab') : 'pointer', flex: 1 }}>
            <SidebarMenuButton asChild>
              <a
                {...(isEditingOrder ? {} : { href: item.url })}
                onClick={(e) => {
                  if (isEditingOrder) {
                    e.preventDefault();
                    e.stopPropagation();
                  }
                }}
              >
                {React.createElement(getIconComponent(item.icon), { className: "h-4 w-4" })}
                <span>{item.name}</span>
              </a>
            </SidebarMenuButton>
          </div>
          {!isEditingOrder && (
            <div className="flex items-center">
              <DropdownMenu key={item.id + "-dropdown"} modal={false}>
                <DropdownMenuTrigger asChild>
                  <SidebarMenuAction
                    showOnHover
                    onClick={(e) => e.stopPropagation()}
                  >
                    <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
                  </SidebarMenuAction>
                </DropdownMenuTrigger>
                <DropdownMenuContent side="right" align="start">
                  <DropdownMenuItem onSelect={() => onEdit(item)}>
                    <Settings className="mr-2 h-4 w-4" />
                    <span>{t('edit_visualization')}</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => onCopyLink(item.url, item.name)}>
                    <Forward className="mr-2 h-4 w-4" />
                    <span>{t('copy_link')}</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onSelect={() => onDelete(item.id)}>
                    <Trash2 className="mr-2 h-4 w-4 text-red-500" />
                    <span className="text-red-500">{t('delete_visualization')}</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )}
        </div>
      </SidebarMenuItem>
    </div>
  );
} 