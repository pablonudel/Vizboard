

interface DateFilterUIProps {
  dateValue: string;
  setDateValue: (v: string) => void;
}

export function DateFilterUI({ dateValue, setDateValue }: DateFilterUIProps) {
  return (
    <input
      type="date"
      className="input input-sm w-full"
      value={dateValue}
      onChange={e => setDateValue(e.target.value)}
    />
  )
}
