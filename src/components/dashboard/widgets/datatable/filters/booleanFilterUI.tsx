import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select"
import { useLanguage } from "@/contexts/language-context"

interface BooleanFilterUIProps {
	boolValue: "" | "true" | "false"
	setBoolValue: (v: "" | "true" | "false") => void
}

export function BooleanFilterUI({
	boolValue,
	setBoolValue,
}: BooleanFilterUIProps) {
	const { t } = useLanguage()
	return (
		<Select
			value={boolValue}
			onValueChange={(val) => setBoolValue(val as "" | "true" | "false")}>
			<SelectTrigger className='input input-sm w-full'>
				<SelectValue placeholder={t("boolean_filter_all")} />
			</SelectTrigger>
			<SelectContent>
				<SelectItem value='true'>{t("boolean_filter_true")}</SelectItem>
				<SelectItem value='false'>{t("boolean_filter_false")}</SelectItem>
			</SelectContent>
		</Select>
	)
}
