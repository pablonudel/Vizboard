import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface BooleanFilterUIProps {
  boolValue: "" | "true" | "false";
  setBoolValue: (v: "" | "true" | "false") => void;
}

export function BooleanFilterUI({ boolValue, setBoolValue }: BooleanFilterUIProps) {
  return (
    <Select
      value={boolValue}
      onValueChange={val => setBoolValue(val as "" | "true" | "false")}
    >
      <SelectTrigger className="input input-sm w-full">
        <SelectValue placeholder="All" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="true">True</SelectItem>
        <SelectItem value="false">False</SelectItem>
      </SelectContent>
    </Select>
  );
}