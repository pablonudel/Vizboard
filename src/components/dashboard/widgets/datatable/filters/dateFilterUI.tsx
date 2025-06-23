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
  const parseDateLocal = (str: string): Date | undefined => {
    if (!str) return undefined;
    const [y, m, d] = str.split("-").map(Number);
    if (!y || !m || !d) return undefined;
    return new Date(y, m - 1, d); // monthIndex es base 0
  };
  const parseRange = (val: string): DateRange | undefined => {
    if (!val) return undefined;
    const [from, to] = val.split(",");
    if (!from) return undefined;
    return {
      from: parseDateLocal(from),
      to: to ? parseDateLocal(to) : undefined,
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
      newVal = `${dateRange.from.getFullYear().toString().padStart(4, '0')}-${(dateRange.from.getMonth()+1).toString().padStart(2, '0')}-${dateRange.from.getDate().toString().padStart(2, '0')},${dateRange.to.getFullYear().toString().padStart(4, '0')}-${(dateRange.to.getMonth()+1).toString().padStart(2, '0')}-${dateRange.to.getDate().toString().padStart(2, '0')}`;
    } else if (dateRange?.from) {
      newVal = `${dateRange.from.getFullYear().toString().padStart(4, '0')}-${(dateRange.from.getMonth()+1).toString().padStart(2, '0')}-${dateRange.from.getDate().toString().padStart(2, '0')}`;
    }
    if (dateValue !== newVal && !(dateValue === undefined && newVal === "")) setDateValue(newVal);
    // eslint-disable-next-line
  }, [dateRange]);

  const [months, setMonths] = React.useState(2);
  React.useEffect(() => {
    const updateMonths = () => setMonths(window.innerWidth < 800 ? 1 : 2);
    updateMonths();
    window.addEventListener('resize', updateMonths);
    return () => window.removeEventListener('resize', updateMonths);
  }, []);

  return (
    <div className="flex flex-col gap-3">
      <div className="w-full" onMouseDown={e => e.stopPropagation()} onClick={e => e.stopPropagation()}>
        <Calendar
          mode="range"
          selected={dateRange}
          onSelect={setDateRange}
          captionLayout={captionLayout}
          numberOfMonths={months}
          className="rounded-lg border shadow-sm w-full"
        />
      </div>
    </div>
  );
}