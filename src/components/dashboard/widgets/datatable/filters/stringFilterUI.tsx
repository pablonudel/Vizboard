import { Input } from '@/components/ui/input';

interface StringFilterUIProps {
  stringValue: string;
  setStringValue: (v: string) => void;
}

export function StringFilterUI ({ stringValue, setStringValue }: StringFilterUIProps) {
  return (
    <Input
      type="text"
      className="input input-sm w-full"
      placeholder="Search string..."
      value={stringValue}
      onChange={e => setStringValue(e.target.value)}
      onClick={e => e.stopPropagation()}
    />
  )
}