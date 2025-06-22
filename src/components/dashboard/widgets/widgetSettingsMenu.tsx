import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import { Widget } from "@prisma/client";
import { EllipsisVertical } from "lucide-react";
import { useState } from "react";

export default function WidgetSettingsMenu({ widget }: { widget: Widget }) {
  const [open, setOpen] = useState(false);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <EllipsisVertical size={18} />
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-48" align="end">
        <DropdownMenuItem>
          Settings
        </DropdownMenuItem>
        <DropdownMenuItem>
          Refresh Data
        </DropdownMenuItem>
        <Separator />
        <DropdownMenuItem
          asChild
          onSelect={e => e.preventDefault()}
        >
          <div>
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <button
                  className="w-full text-left"
                  onClick={e => {
                    e.stopPropagation();
                    setOpen(true);
                  }}
                >
                  Delete {widget.title}
                </button>
              </DialogTrigger>
              <DialogContent description="Delete widget confirmation dialog.">
                <DialogHeader>
                  <DialogTitle>Delete {widget.title} </DialogTitle>
                </DialogHeader>
                <p>Are you sure you want to delete this widget?</p>
                <DialogFooter>
                  <Button variant="destructive" onClick={() => {
                    // Handle widget deletion logic here
                    setOpen(false);
                  }}>
                    Delete
                  </Button>
                  <Button onClick={() => setOpen(false)}>
                    Cancel
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
