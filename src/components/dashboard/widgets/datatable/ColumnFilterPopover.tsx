import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ListFilter } from "lucide-react";
import { useState } from "react";

interface ColumnFilterValue {
  id: string;
  value:
    | string
    | number
    | boolean
    | Array<string | number | boolean>
    | null
    | { op: string; value: string | number | [number, number] };
  operator?: "eq" | "gt" | "lt" | "between" | "contains";
}

interface ColumnFilterPopoverProps {
  type: "number" | "string" | "date" | "boolean" | "array";
  columnId: string;
  onApply: (filter: ColumnFilterValue) => void;
  onReset: () => void;
  currentFilter?: ColumnFilterValue;
  triggerProps?: React.HTMLAttributes<HTMLButtonElement>;
}

export function ColumnFilterPopover({
  type,
  columnId,
  onApply,
  onReset,
  currentFilter,
  triggerProps,
}: ColumnFilterPopoverProps) {
  // --- Estados para cada tipo de filtro ---
  const [open, setOpen] = useState(false);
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
  const [dateValue, setDateValue] = useState<string>(
    type === "date" && typeof currentFilter?.value === "string" ? currentFilter.value : ""
  );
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

  // --- UI para cada tipo de filtro ---
  let filterUI = null;
  switch (type) {
    case "number":
      filterUI = (
        <div className="flex flex-col gap-2">
          <Select
            value={numberOperator}
            onValueChange={(value) => {
              setNumberOperator(value as "eq" | "gt" | "lt" | "between" | "contains");
              setNumberValue("");
              setNumberValue2("");
            }}
          >
            <SelectTrigger className="input input-sm">
              <SelectValue placeholder="Operator" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="eq">Equal to</SelectItem>
              <SelectItem value="gt">Greater than</SelectItem>
              <SelectItem value="lt">Less than</SelectItem>
              <SelectItem value="between">Between...</SelectItem>
              <SelectItem value="contains">Contains...</SelectItem>
            </SelectContent>
          </Select>
          {numberOperator === "between" ? (
            <div className="flex gap-2">
              <Input
                type="number"
                className="input input-sm w-full"
                placeholder="Min"
                value={numberValue}
                onChange={e => setNumberValue(e.target.value)}
              />
              <Input
                type="number"
                className="input input-sm w-full"
                placeholder="Max"
                value={numberValue2}
                onChange={e => setNumberValue2(e.target.value)}
              />
            </div>
          ) : (
            <Input
              type={numberOperator === "contains" ? "text" : "number"}
              className="input input-sm w-full"
              placeholder={numberOperator === "contains" ? "Search substring..." : "Number..."}
              value={numberValue}
              onChange={e => setNumberValue(e.target.value)}
            />
          )}
        </div>
      );
      break;
    case "string":
      filterUI = (
        <input
          type="text"
          className="input input-sm w-full"
          placeholder="Texto..."
          value={stringValue}
          onChange={e => setStringValue(e.target.value)}
        />
      );
      break;
    case "date":
      filterUI = (
        <input
          type="date"
          className="input input-sm w-full"
          value={dateValue}
          onChange={e => setDateValue(e.target.value)}
        />
      );
      break;
    case "boolean":
      filterUI = (
        <select
          className="input input-sm w-full"
          value={boolValue}
          onChange={e => setBoolValue(e.target.value as "" | "true" | "false")}
        >
          <option value="">Cualquiera</option>
          <option value="true">Verdadero</option>
          <option value="false">Falso</option>
        </select>
      );
      break;
    case "array":
      filterUI = (
        <input
          type="text"
          className="input input-sm w-full"
          placeholder="Valor (separar por coma)"
          value={arrayValue}
          onChange={e => setArrayValue(e.target.value)}
        />
      );
      break;
    default:
      filterUI = <div className="text-muted-foreground">Sin filtro disponible</div>;
  }

  // --- Handler para aplicar filtro ---
  function handleApply(e: React.MouseEvent) {
    e.stopPropagation();
    let value: string | number | boolean | Array<string | number | boolean> | { op: string; value: string | number | [number, number] } | null = null;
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
        value = stringValue || null;
        break;
      case "date":
        value = dateValue || null;
        break;
      case "boolean":
        value = boolValue === "" ? null : boolValue === "true";
        break;
      case "array":
        value = arrayValue
          .split(",")
          .map(v => v.trim())
          .filter(v => v.length > 0);
        if ((value as Array<string | number | boolean>).length === 0) value = null;
        break;
      default:
        value = null;
    }
    onApply({ id: columnId, value });
    setOpen(false); // Close popover after apply
  }

  function handleReset(e: React.MouseEvent) {
    e.stopPropagation();
    setNumberValue("");
    setNumberValue2("");
    setStringValue("");
    setDateValue("");
    setBoolValue("");
    setArrayValue("");
    setNumberOperator("eq");
    onReset();
    setOpen(false); // Close popover after reset
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger {...triggerProps} className={["filter-trigger", triggerProps?.className].filter(Boolean).join(" ")}>
        <ListFilter size={14}/>
      </PopoverTrigger>
      <PopoverContent className="filter-popover" side="top">
        <div className="mb-2 font-semibold">FILTER BY {columnId.toUpperCase()}</div>
        <div className="mb-2">{filterUI}</div>
        <div className="flex gap-2 mt-4">
          <Button
            className="px-2 py-1 text-xs rounded-md"
            onClick={handleReset}
          >
            Reset
          </Button>
          <Button
            className="px-2 py-1 text-xs rounded-md"
            onClick={handleApply}
          >
            Apply
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
