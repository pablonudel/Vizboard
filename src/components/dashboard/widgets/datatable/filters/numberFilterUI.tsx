import { Input } from "@/components/ui/input"
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select"
import { useLanguage } from "@/contexts/language-context"

interface NumberFilterUIProps {
	operator: "eq" | "gt" | "lt" | "between" | "contains"
	setOperator: (op: NumberFilterUIProps["operator"]) => void
	value: string
	setValue: (v: string) => void
	value2: string
	setValue2: (v: string) => void
}

export function NumberFilterUI({
	operator,
	setOperator,
	value,
	setValue,
	value2,
	setValue2,
}: NumberFilterUIProps) {
	const { t } = useLanguage()
	return (
		<div className='flex gap-2'>
			<Select
				value={operator}
				onValueChange={(val) => {
					setOperator(val as NumberFilterUIProps["operator"])
					setValue("")
					setValue2("")
				}}>
				<SelectTrigger className='input input-sm'>
					<SelectValue placeholder={t("number_filter_operator")} />
				</SelectTrigger>
				<SelectContent>
					<SelectItem value='eq'>{t("number_filter_eq")}</SelectItem>
					<SelectItem value='gt'>{t("number_filter_gt")}</SelectItem>
					<SelectItem value='lt'>{t("number_filter_lt")}</SelectItem>
					<SelectItem value='between'>{t("number_filter_between")}</SelectItem>
					<SelectItem value='contains'>
						{t("number_filter_contains")}
					</SelectItem>
				</SelectContent>
			</Select>
			{operator === "between" ? (
				<div className='flex gap-2'>
					<Input
						type='number'
						className='input input-sm w-full'
						placeholder={t("number_filter_min")}
						value={value}
						onChange={(e) => setValue(e.target.value)}
						onClick={(e) => e.stopPropagation()}
					/>
					<Input
						type='number'
						className='input input-sm w-full'
						placeholder={t("number_filter_max")}
						value={value2}
						onChange={(e) => setValue2(e.target.value)}
						onClick={(e) => e.stopPropagation()}
					/>
				</div>
			) : (
				<Input
					type={operator === "contains" ? "text" : "number"}
					className='input input-sm w-full'
					placeholder={
						operator === "contains"
							? t("number_filter_search_substring")
							: t("number_filter_number")
					}
					value={value}
					onChange={(e) => setValue(e.target.value)}
					onClick={(e) => e.stopPropagation()}
				/>
			)}
		</div>
	)
}
