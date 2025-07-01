import { deleteWidgetAction } from "@/app/actions/dashboard/deleteWidget";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import { revalidateProjectWidgets } from "@/hooks/dashboard";
import { useDialogActions } from "@/store/dashboard/widgetDialogStore";
import { Widget } from "@prisma/client";
import { EllipsisVertical, Edit, RefreshCw, Trash2, Settings } from "lucide-react";
import { useState } from "react";
import { useProjectData } from "@/components/providers/ProjectDataProvider";
import { usePathname } from "next/navigation";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";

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
        <Button variant="ghost" size="sm" className="h-8 w-8 p-0 hover:bg-muted">
          <EllipsisVertical size={16} />
          <span className="sr-only">Open widget settings</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end">
        {!isPublicDashboard && (
          <DropdownMenuItem onClick={() => openEditDialog(widget)} className="cursor-pointer">
            <Edit className="mr-2 h-4 w-4" />
            <span>Edit Widget</span>
          </DropdownMenuItem>
        )}
        {onRefresh && (
          <DropdownMenuItem 
            onClick={handleRefresh} 
            disabled={isRefreshing}
            className="cursor-pointer"
          >
            <RefreshCw className={`mr-2 h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>{isRefreshing ? 'Refreshing...' : 'Refresh Data'}</span>
          </DropdownMenuItem>
        )}
        {!isPublicDashboard && <Separator />}
        {!isPublicDashboard && (
          <DropdownMenuItem
            asChild
            onSelect={e => e.preventDefault()}
            className="cursor-pointer text-destructive focus:text-destructive"
          >
            <div>
              <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <DialogTrigger asChild>
                  <button
                    className="flex w-full items-center px-2 py-1.5 text-sm outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground"
                    onClick={e => {
                      e.stopPropagation();
                      setDeleteDialogOpen(true);
                    }}
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete Widget
                  </button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[500px]">
                  <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-destructive">
                      <Trash2 className="h-5 w-5" />
                      Delete Widget
                    </DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <Alert>
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>
                        This action cannot be undone. This will permanently delete the widget
                        <span className="font-semibold"> &ldquo;{widget.title}&rdquo;</span>
                        and all its associated data.
                      </AlertDescription>
                    </Alert>
                    <div className="rounded-lg border bg-muted/50 p-4">
                      <h4 className="font-medium mb-2">Widget Details</h4>
                      <div className="space-y-1 text-sm text-muted-foreground">
                        <div><strong>Type:</strong> {widget.type}</div>
                        <div><strong>Description:</strong> {widget.description || 'No description'}</div>
                        <div><strong>Created:</strong> {new Date(widget.createdAt).toLocaleDateString()}</div>
                      </div>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button 
                      variant="outline" 
                      onClick={() => setDeleteDialogOpen(false)} 
                      disabled={isDeleting}
                    >
                      Cancel
                    </Button>
                    <Button 
                      variant="destructive" 
                      onClick={handleDelete}
                      disabled={isDeleting}
                      className="min-w-[100px]"
                    >
                      {isDeleting ? (
                        <>
                          <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                          Deleting...
                        </>
                      ) : (
                        <>
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete
                        </>
                      )}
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
