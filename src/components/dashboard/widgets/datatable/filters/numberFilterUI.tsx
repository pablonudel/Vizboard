import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface NumberFilterUIProps {
  operator: "eq" | "gt" | "lt" | "between" | "contains";
  setOperator: (op: NumberFilterUIProps["operator"]) => void;
  value: string;
  setValue: (v: string) => void;
  value2: string;
  setValue2: (v: string) => void;
}

export function NumberFilterUI({
  operator,
  setOperator,
  value,
  setValue,
  value2,
  setValue2,
}: NumberFilterUIProps) {
  return (
    <div className="flex gap-2">
      <Select
        value={operator}
        onValueChange={(val) => {
          setOperator(val as NumberFilterUIProps["operator"]);
          setValue("");
          setValue2("");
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
      {operator === "between" ? (
        <div className="flex gap-2">
          <Input
            type="number"
            className="input input-sm w-full"
            placeholder="Min"
            value={value}
            onChange={e => setValue(e.target.value)}
            onClick={e => e.stopPropagation()}
          />
          <Input
            type="number"
            className="input input-sm w-full"
            placeholder="Max"
            value={value2}
            onChange={e => setValue2(e.target.value)}
            onClick={e => e.stopPropagation()}
          />
        </div>
      ) : (
        <Input
          type={operator === "contains" ? "text" : "number"}
          className="input input-sm w-full"
          placeholder={operator === "contains" ? "Search substring..." : "Number..."}
          value={value}
          onChange={e => setValue(e.target.value)}
          onClick={e => e.stopPropagation()}
        />
      )}
    </div>
  );
}