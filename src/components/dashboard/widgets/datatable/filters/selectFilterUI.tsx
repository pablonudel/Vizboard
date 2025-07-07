import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select"
import { useLanguage } from "@/contexts/language-context"

interface SelectFilterUIProps {
	value: string[]
	setValue: (v: string[]) => void
	options: { label: string; value: string }[]
}

export function SelectFilterUI({
	value,
	setValue,
	options,
}: SelectFilterUIProps) {
	const { t } = useLanguage()
	return (
		<Select
			value={value.length > 0 ? value[0] : undefined}
			onValueChange={(val) => setValue(val ? [val] : [])}>
			<SelectTrigger className='input input-sm w-full'>
				<SelectValue placeholder={t("select_filter_all")} />
			</SelectTrigger>
			<SelectContent>
				<SelectItem value={"__ALL__"}>{t("select_filter_all")}</SelectItem>
				{options.map((opt) => (
					<SelectItem key={opt.value} value={opt.value}>
						{opt.label}
					</SelectItem>
				))}
			</SelectContent>
		</Select>
	)
}
