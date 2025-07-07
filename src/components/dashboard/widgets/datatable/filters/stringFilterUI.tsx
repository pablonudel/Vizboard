import { Input } from "@/components/ui/input"
import { useLanguage } from "@/contexts/language-context"

interface StringFilterUIProps {
	stringValue: string
	setStringValue: (v: string) => void
}

export function StringFilterUI({
	stringValue,
	setStringValue,
}: StringFilterUIProps) {
	const { t } = useLanguage()
	return (
		<Input
			type='text'
			className='input input-sm w-full'
			placeholder={t("string_filter_search")}
			value={stringValue}
			onChange={(e) => setStringValue(e.target.value)}
			onClick={(e) => e.stopPropagation()}
		/>
	)
}
