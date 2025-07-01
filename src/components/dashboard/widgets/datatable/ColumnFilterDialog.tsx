import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger, DialogFooter, DialogHeader } from "@/components/ui/dialog";
import { format } from "date-fns";
import { ListFilter, RefreshCw, Check } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { ArrayFilterUI } from "./filters/arrayFilterUI";
import { BooleanFilterUI } from "./filters/booleanFilterUI";
import { DateFilterUI } from "./filters/dateFilterUI";
import { NumberFilterUI } from "./filters/numberFilterUI";
import { StringFilterUI } from "./filters/stringFilterUI";
import { SelectFilterUI } from "./filters/selectFilterUI";

interface ColumnFilterValue {
  id: string;
  value:
    | string
    | number
    | boolean
    | Array<string | number | boolean>
    | null
    | { op: string; value: string | number | [number, number] }
    | { from: string; to: string }
    | { values: string[]; mode: "any" | "all" };
  operator?: "eq" | "gt" | "lt" | "between" | "contains";
}

interface ColumnFilterDialogProps {
  type: "number" | "string" | "date" | "boolean" | "array" | "json";
  columnId: string;
  onApply: (filter: ColumnFilterValue) => void;
  onReset: () => void;
  currentFilter?: ColumnFilterValue;
  triggerProps?: React.HTMLAttributes<HTMLButtonElement>;
  enableColumnFilter?: boolean;
  meta?: {
    filterType?: "select";
    filterOptions?: { label: string; value: string }[];
  };
}

export function ColumnFilterDialog({
  type,
  columnId,
  onApply,
  onReset,
  currentFilter,
  triggerProps,
  enableColumnFilter = true,
  meta,
}: ColumnFilterDialogProps) {

  const [open, setOpen] = useState(false);

  // Global handler to manage dialog open state and track last active time
  function handleDialogOpenChange(isOpen: boolean) {
    setOpen(isOpen);
    if (typeof window !== 'undefined') {
      if (isOpen) {
        (window as Window & { __datatableFilterDialogLastActive?: number }).__datatableFilterDialogLastActive = Date.now();
      } else {
        // Al cerrar, marca el último cierre
        (window as Window & { __datatableFilterDialogLastActive?: number }).__datatableFilterDialogLastActive = Date.now();
      }
    }
  }

  const [numberOperator, setNumberOperator] = useState<"eq" | "gt" | "lt" | "between" | "contains">(
    (currentFilter && currentFilter.operator) || "eq"
  );
  const [numberValue, setNumberValue] = useState<string>(
    currentFilter && typeof currentFilter.value === "number"
      ? String(currentFilter.value)
      : currentFilter && Array.isArray(currentFilter.value) && currentFilter.value.length > 0
      ? String(currentFilter.value[0])
      : ""
  );
  const [numberValue2, setNumberValue2] = useState<string>(
    currentFilter && currentFilter.operator === "between" && Array.isArray(currentFilter.value) && currentFilter.value.length === 2
      ? String(currentFilter.value[1])
      : ""
  );
  const [stringValue, setStringValue] = useState<string>(
    typeof currentFilter?.value === "string" ? currentFilter.value : ""
  );
  // Ref to always hold the latest selected value for select filters
  const lastSelectValue = useRef<string>(
    typeof currentFilter?.value === "string" ? currentFilter.value : ""
  );
  // State for date filters
  const [dateMode, setDateMode] = useState<"date" | "datetime" | "range">("date");
  const [dateValue, setDateValue] = useState<string | Date | { from: Date; to: Date } | null>(null);
  const [boolValue, setBoolValue] = useState<"" | "true" | "false">(
    typeof currentFilter?.value === "boolean"
      ? currentFilter.value
        ? "true"
        : "false"
      : ""
  );
  const [arrayValue, setArrayValue] = useState<string>(
    Array.isArray(currentFilter?.value)
      ? (currentFilter.value as Array<string | number | boolean>).join(",")
      : ""
  );
  const [arrayMode, setArrayMode] = useState<"any" | "all">("any");

  // UI for each filter type
  let filterUI = null;
  if (!enableColumnFilter) {
    filterUI = <div className="text-muted-foreground">Filter not available</div>;
  } else if (meta?.filterType === "select" && Array.isArray(meta?.filterOptions)) {
    // Siempre usar string para el valor, nunca array
    const selectValue = typeof currentFilter?.value === "string"
      ? currentFilter.value
      : Array.isArray(currentFilter?.value) && currentFilter.value.length > 0
        ? String(currentFilter.value[0])
        : "";
    filterUI = (
      <SelectFilterUI
        value={selectValue ? [selectValue] : []}
        setValue={vals => {
          if (vals[0] === "__ALL__" || !vals[0]) {
            setStringValue("");
            lastSelectValue.current = undefined;
          } else {
            setStringValue(vals[0]);
            lastSelectValue.current = vals[0];
          }
        }}
        options={meta.filterOptions as { label: string; value: string }[]}
      />
    );
  } else {
    switch (type) {
      case "number":
        filterUI = (
          <NumberFilterUI
            operator={numberOperator}
            setOperator={setNumberOperator}
            value={numberValue}
            setValue={setNumberValue}
            value2={numberValue2}
            setValue2={setNumberValue2}
          />
        );
        break;
      case "string":
      case "json":
        filterUI = (
          <StringFilterUI
            stringValue={stringValue}
            setStringValue={setStringValue}
          />
        );
        break;
      case "date":
        filterUI = (
          <DateFilterUI
            dateValue={typeof dateValue === 'string' ? dateValue : ''}
            setDateValue={(value) => setDateValue(value)}
          />
        );
        break;
      case "boolean":
        filterUI = (
          <BooleanFilterUI
            boolValue={boolValue}
            setBoolValue={setBoolValue}
          />
        );
        break;
      case "array":
        filterUI = (
          <ArrayFilterUI
            arrayValue={arrayValue}
            setArrayValue={setArrayValue}
            arrayMode={arrayMode}
            setArrayMode={setArrayMode}
          />
        );
        break;
      default:
        filterUI = <div className="text-muted-foreground">Filter not available</div>;
    }
  }

  // handleApply function to apply the filter
  function handleApply(e: React.MouseEvent) {
    e.stopPropagation();
    let value: ColumnFilterValue['value'] = null;
    switch (type) {
      case "number":
        if (numberOperator === "between") {
          value =
            numberValue.trim() !== "" && numberValue2.trim() !== ""
              ? { op: "between", value: [Number(numberValue), Number(numberValue2)] }
              : null;
        } else if (numberOperator === "contains") {
          value = numberValue.trim() !== "" ? { op: "contains", value: numberValue } : null;
        } else if (numberValue.trim() !== "") {
          value = { op: numberOperator, value: Number(numberValue) };
        } else {
          value = null;
        }
        break;
      case "string":
        // For select filters, always use the latest value from lastSelectValue
        value = meta?.filterType === "select" ? (lastSelectValue.current ?? null) : stringValue || null;
        break;
      case "date":
        if (dateMode === "date") {
          value = typeof dateValue === "string" ? dateValue : dateValue instanceof Date ? format(dateValue, "yyyy-MM-dd") : null;
        } else if (dateMode === "datetime") {
          value = dateValue instanceof Date ? dateValue.toISOString() : null;
        } else if (dateMode === "range") {
          value = (dateValue && typeof dateValue === "object" && "from" in dateValue && "to" in dateValue && dateValue.from && dateValue.to)
            ? { from: dateValue.from.toISOString(), to: dateValue.to.toISOString() }
            : null;
        }
        break;
      case "boolean":
        value = boolValue === "" ? null : boolValue === "true";
        break;
      case "array":
        const arr = arrayValue
          .split(",")
          .map(v => v.trim())
          .filter(v => v.length > 0);
        value = arr.length === 0 ? null : { values: arr, mode: arrayMode };
        break;
      default:
        value = null;
    }
    // For select, force string or null
    if (meta?.filterType === "select") {
      value = typeof value === "string" ? value : null;
    }
    onApply({ id: columnId, value });
    setOpen(false);
  }

  function handleReset(e: React.MouseEvent) {
    e.stopPropagation();
    setNumberValue("");
    setNumberValue2("");
    setStringValue("");
    setDateValue(null);
    setDateMode("date");
    setBoolValue("");
    setArrayValue("");
    setNumberOperator("eq");
    onReset();
    setOpen(false);
  }

  // Sync stringValue with the current filter when opening the dialog or changing currentFilter
  useEffect(() => {
    if (meta?.filterType === "select") {
      if (typeof currentFilter?.value === "string") {
        setStringValue(currentFilter.value);
        lastSelectValue.current = currentFilter.value;
              } else {
          setStringValue("");
          lastSelectValue.current = null;
        }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, currentFilter?.value]);

  return (
    <Dialog open={open} onOpenChange={handleDialogOpenChange}>
      <DialogTrigger asChild>
        <button 
          type="button" 
          {...triggerProps} 
          className={[
            "filter-trigger p-1 rounded hover:bg-muted transition-colors",
            triggerProps?.className
          ].filter(Boolean).join(" ")}
        >
          <ListFilter 
            size={14} 
            strokeWidth={3} 
            className={
              currentFilter && currentFilter.value != null && currentFilter.value !== "" 
                ? "text-yellow-600" 
                : "text-zinc-400 dark:text-zinc-500"
            } 
          />
        </button>
      </DialogTrigger>
      <DialogContent 
        className={`filter-dialog ${
          type === "date" ? "!max-w-[600px]" : 
          type === "boolean" ? "!max-w-[300px]" :
          "max-w-[500px]"
        }`} 
        onOpenAutoFocus={e => e.preventDefault()}
        onClick={e => e.stopPropagation()} // Previene que el click burbujee y active el ordenamiento
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ListFilter className="h-4 w-4" />
            Filter by {columnId.toUpperCase()}
          </DialogTitle>
        </DialogHeader>
        <div className="py-4">
          {filterUI}
        </div>
        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleReset}
            className="flex items-center gap-2"
          >
            <RefreshCw className="h-3 w-3" />
            Reset
          </Button>
          <Button
            size="sm"
            onClick={handleApply}
            className="flex items-center gap-2"
          >
            <Check className="h-3 w-3" />
            Apply
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
