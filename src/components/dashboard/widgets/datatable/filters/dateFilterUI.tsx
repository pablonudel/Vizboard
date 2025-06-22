"use client";

import { Calendar } from "@/components/ui/calendar";
import * as React from "react";
import { DateRange } from "react-day-picker";

interface DateFilterUIProps {
  dateValue: string;
  setDateValue: (v: string) => void;
}

export function DateFilterUI({ dateValue, setDateValue }: DateFilterUIProps) {
  // Parse dateValue as range: "YYYY-MM-DD,YYYY-MM-DD" o ""
  const parseRange = (val: string): DateRange | undefined => {
    if (!val) return undefined;
    const [from, to] = val.split(",");
    if (!from) return undefined;
    return {
      from: new Date(from),
      to: to ? new Date(to) : undefined,
    };
  };
  const [dateRange, setDateRange] = React.useState<DateRange | undefined>(parseRange(dateValue));
  // Siempre usar 'dropdown' para permitir selección de mes y año
  const captionLayout = "dropdown" as const;

  // Solo actualizar el estado local si el valor serializado cambió
  React.useEffect(() => {
    const parsed = parseRange(dateValue);
    if (
      (!parsed?.from && !dateRange?.from) ||
      (parsed?.from?.toISOString() === dateRange?.from?.toISOString() &&
        parsed?.to?.toISOString() === dateRange?.to?.toISOString())
    ) {
      return;
    }
    setDateRange(parsed);
    // eslint-disable-next-line
  }, [dateValue]);

  // Solo actualizar el prop si el valor serializado cambió
  React.useEffect(() => {
    let newVal = "";
    if (dateRange?.from && dateRange?.to) {
      newVal = `${dateRange.from.toISOString().slice(0,10)},${dateRange.to.toISOString().slice(0,10)}`;
    } else if (dateRange?.from) {
      newVal = dateRange.from.toISOString().slice(0,10);
    }
    if (dateValue !== newVal) setDateValue(newVal);
    // eslint-disable-next-line
  }, [dateRange]);

  return (
    <div className="flex flex-col gap-3">
      <div className="w-full">
        <Calendar
          mode="range"
          selected={dateRange}
          onSelect={setDateRange}
          captionLayout={captionLayout}
          numberOfMonths={1}
          className="rounded-lg border shadow-sm w-full"
        />
      </div>
    </div>
  );
}