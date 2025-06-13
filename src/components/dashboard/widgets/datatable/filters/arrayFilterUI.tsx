import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface ArrayFilterUIProps {
  arrayValue: string;
  setArrayValue: (v: string) => void;
  arrayMode: "any" | "all";
  setArrayMode: (v: "any" | "all") => void;
}

export function ArrayFilterUI({ arrayValue, setArrayValue, arrayMode, setArrayMode }: ArrayFilterUIProps) {
  return (
    <div className="flex gap-2">
      <Select value={arrayMode} onValueChange={val => setArrayMode(val as "any" | "all")}>
        <SelectTrigger className="input input-sm w-full">
          <SelectValue placeholder="Mode" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="any">Contains any</SelectItem>
          <SelectItem value="all">Contains all</SelectItem>
        </SelectContent>
      </Select>
      <Input
        type="text"
        className="input input-sm w-full"
        placeholder="Value (comma separated)"
        value={arrayValue}
        onChange={e => setArrayValue(e.target.value)}
      />
    </div>
  );
}