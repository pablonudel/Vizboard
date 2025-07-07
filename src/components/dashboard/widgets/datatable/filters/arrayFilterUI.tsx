import { Input } from "@/components/ui/input"
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select"
import { useLanguage } from "@/contexts/language-context"

interface ArrayFilterUIProps {
	arrayValue: string
	setArrayValue: (v: string) => void
	arrayMode: "any" | "all"
	setArrayMode: (v: "any" | "all") => void
}

export function ArrayFilterUI({
	arrayValue,
	setArrayValue,
	arrayMode,
	setArrayMode,
}: ArrayFilterUIProps) {
	const { t } = useLanguage()
	return (
		<div className='flex gap-2'>
			<Select
				value={arrayMode}
				onValueChange={(val) => setArrayMode(val as "any" | "all")}>
				<SelectTrigger className='input input-sm w-full'>
					<SelectValue placeholder={t("array_filter_mode")} />
				</SelectTrigger>
				<SelectContent>
					<SelectItem value='any'>{t("array_filter_contains_any")}</SelectItem>
					<SelectItem value='all'>{t("array_filter_contains_all")}</SelectItem>
				</SelectContent>
			</Select>
			<Input
				type='text'
				className='input input-sm w-full'
				placeholder={t("array_filter_value_placeholder")}
				value={arrayValue}
				onChange={(e) => setArrayValue(e.target.value)}
			/>
		</div>
	)
}
