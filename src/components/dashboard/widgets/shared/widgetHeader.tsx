import { Widget } from "@prisma/client";
import WidgetSettingsMenu from "./widgetSettingsMenu";

interface WidgetHeaderProps {
  widget: Widget;
}

/**
 * Header estándar para todos los widgets
 * Incluye título y menú de configuración
 */
export function WidgetHeader({ widget }: WidgetHeaderProps) {
  return (
    <div className="flex items-center justify-between p-4 pb-2">
      <h3 className="font-semibold text-lg">
        {widget.title || `Widget ${widget.type}`}
      </h3>
      <WidgetSettingsMenu widget={widget} />
    </div>
  );
}
