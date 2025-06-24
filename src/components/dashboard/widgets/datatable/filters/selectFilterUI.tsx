import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface SelectFilterUIProps {
  value: string[];
  setValue: (v: string[]) => void;
  options: { label: string; value: string }[];
}

export function SelectFilterUI({ value, setValue, options }: SelectFilterUIProps) {
  return (
    <Select
      value={value.length > 0 ? value[0] : undefined}
      onValueChange={val => setValue(val ? [val] : [])}
    >
      <SelectTrigger className="input input-sm w-full">
        <SelectValue placeholder="All" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={"__ALL__"}>All</SelectItem>
        {options.map(opt => (
          <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
