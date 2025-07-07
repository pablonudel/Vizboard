"use client"

import { Calendar } from "@/components/ui/calendar"
import { useLanguage } from "@/contexts/language-context"
import * as React from "react"
import { DateRange } from "react-day-picker"

interface DateFilterUIProps {
	dateValue: string
	setDateValue: (v: string) => void
}

export function DateFilterUI({ dateValue, setDateValue }: DateFilterUIProps) {
	const { t } = useLanguage()
	const parseDateLocal = (str: string): Date | undefined => {
		if (!str) return undefined
		const [y, m, d] = str.split("-").map(Number)
		if (!y || !m || !d) return undefined
		return new Date(y, m - 1, d)
	}
	const parseRange = (val: string): DateRange | undefined => {
		if (!val) return undefined
		const [from, to] = val.split(",")
		if (!from) return undefined
		return {
			from: parseDateLocal(from),
			to: to ? parseDateLocal(to) : undefined,
		}
	}
	const [dateRange, setDateRange] = React.useState<DateRange | undefined>(
		parseRange(dateValue)
	)
	const captionLayout = "dropdown" as const

	// Only update dateRange if dateValue changed
	React.useEffect(() => {
		const parsed = parseRange(dateValue)
		if (
			(!parsed?.from && !dateRange?.from) ||
			(parsed?.from?.toISOString() === dateRange?.from?.toISOString() &&
				parsed?.to?.toISOString() === dateRange?.to?.toISOString())
		) {
			return
		}
		setDateRange(parsed)
		// eslint-disable-next-line
	}, [dateValue])

	// Only update dateValue if dateRange changed
	React.useEffect(() => {
		let newVal = ""
		if (dateRange?.from && dateRange?.to) {
			newVal = `${dateRange.from.getFullYear().toString().padStart(4, "0")}-${(
				dateRange.from.getMonth() + 1
			)
				.toString()
				.padStart(2, "0")}-${dateRange.from
				.getDate()
				.toString()
				.padStart(2, "0")},${dateRange.to
				.getFullYear()
				.toString()
				.padStart(4, "0")}-${(dateRange.to.getMonth() + 1)
				.toString()
				.padStart(2, "0")}-${dateRange.to
				.getDate()
				.toString()
				.padStart(2, "0")}`
		} else if (dateRange?.from) {
			newVal = `${dateRange.from.getFullYear().toString().padStart(4, "0")}-${(
				dateRange.from.getMonth() + 1
			)
				.toString()
				.padStart(2, "0")}-${dateRange.from
				.getDate()
				.toString()
				.padStart(2, "0")}`
		}
		if (dateValue !== newVal && !(dateValue === undefined && newVal === ""))
			setDateValue(newVal)
		// eslint-disable-next-line
	}, [dateRange])

	const [months, setMonths] = React.useState(2)
	React.useEffect(() => {
		const updateMonths = () => setMonths(window.innerWidth < 800 ? 1 : 2)
		updateMonths()
		window.addEventListener("resize", updateMonths)
		return () => window.removeEventListener("resize", updateMonths)
	}, [])

	return (
		<div className='flex flex-col gap-3'>
			<div className='font-medium text-sm mb-1'>{t("date_filter_label")}</div>
			<div
				className='w-full'
				onMouseDown={(e) => e.stopPropagation()}
				onClick={(e) => e.stopPropagation()}>
				<Calendar
					mode='range'
					selected={dateRange}
					onSelect={setDateRange}
					captionLayout={captionLayout}
					numberOfMonths={months}
					className='rounded-lg border shadow-sm w-full'
				/>
			</div>
		</div>
	)
}
