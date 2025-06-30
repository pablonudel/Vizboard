import { deleteWidgetAction } from "@/app/actions/dashboard/deleteWidget";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import { revalidateProjectWidgets } from "@/hooks/dashboard";
import { useDialogActions } from "@/store/dashboard/widgetDialogStore";
import { Widget } from "@prisma/client";
import { EllipsisVertical } from "lucide-react";
import { useState } from "react";
import { useProjectData } from "@/components/providers/ProjectDataProvider";
import { usePathname } from "next/navigation";

export default function WidgetSettingsMenu({ widget, onRefresh }: { widget: Widget, onRefresh?: () => Promise<void> | void }) {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const { openEditDialog } = useDialogActions();
  const projectData = useProjectData();
  const pathname = usePathname();

  const isPublicDashboard = projectData?.isPublic && pathname.startsWith("/public/");

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const result = await deleteWidgetAction(widget.id);
      if (result.success) {
        await revalidateProjectWidgets(widget.projectId);
        setDeleteDialogOpen(false);
      } else {
        console.error('Error deleting widget:', result.error);
      }
    } catch (error) {
      console.error('Error deleting widget:', error);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleRefresh = async () => {
    if (!onRefresh) return;
    setIsRefreshing(true);
    try {
      await onRefresh();
    } catch (error) {
      console.error('Error refreshing data:', error);
    } finally {
      setIsRefreshing(false);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <EllipsisVertical size={18} />
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-48" align="end">
        {!isPublicDashboard && (
          <DropdownMenuItem onClick={() => openEditDialog(widget)}>
            Edit Widget
          </DropdownMenuItem>
        )}
        <DropdownMenuItem onClick={handleRefresh} disabled={isRefreshing || !onRefresh}>
          {isRefreshing ? 'Refreshing...' : 'Refresh Data'}
        </DropdownMenuItem>
        {!isPublicDashboard && <Separator />}
        {!isPublicDashboard && (
          <DropdownMenuItem
            asChild
            onSelect={e => e.preventDefault()}
          >
            <div>
              <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <DialogTrigger asChild>
                  <button
                    className="w-full text-left"
                    onClick={e => {
                      e.stopPropagation();
                      setDeleteDialogOpen(true);
                    }}
                  >
                    Delete Widget
                  </button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Delete {widget.title} </DialogTitle>
                  </DialogHeader>
                  <p>Are you sure you want to delete this widget?<br />This action cannot be undone.</p>
                  <DialogFooter>
                    <Button 
                      variant="destructive" 
                      onClick={handleDelete}
                      disabled={isDeleting}
                    >
                      {isDeleting ? 'Deleting...' : 'Delete'}
                    </Button>
                    <Button onClick={() => setDeleteDialogOpen(false)} disabled={isDeleting}>
                      Cancel
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
