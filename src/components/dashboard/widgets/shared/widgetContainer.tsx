import { Card } from "@/components/ui/card";
import { Widget } from "@prisma/client";
import { ReactNode } from "react";
import { WidgetHeader } from "./widgetHeader";

interface WidgetContainerProps {
  widget: Widget;
  children: ReactNode;
  className?: string;
}

/**
 * Contenedor base para todos los widgets del dashboard
 * Proporciona el layout y header consistente
 */
export function WidgetContainer({ widget, children, className = "" }: WidgetContainerProps) {
  return (
    <Card className={`bg-muted/50 border-none rounded-md ${className}`}>
      <WidgetHeader widget={widget} />
      <div className="p-4">
        {children}
      </div>
    </Card>
  );
}
