import {
	Table2,
	ChartArea,
	ChartColumnIncreasing,
	ChartSpline,
	ChartPie,
	LetterText,
} from "lucide-react"

export const widgets = [
	{
		type: "DataTables",
		icon: Table2,
		subtypes: ["Simple DataTable", "Integrated DataTable"],
	},
	{
		type: "Area Charts",
		icon: ChartArea,
		subtypes: ["Basic Area", "Linear Area", "Step Area"],
	},
	{
		type: "Bar Charts",
		icon: ChartColumnIncreasing,
		subtypes: ["Basic Bar", "Stacked Bar", "Horizontal Bar"],
	},
	{
		type: "Line Charts",
		icon: ChartSpline,
		subtypes: ["Basic Line", "Linear Line", "Step Line"],
	},
	{
		type: "Pie Charts",
		icon: ChartPie,
		subtypes: ["Basic Pie", "Donut Pie", "Stacked Pie"],
	},
	{
		type: "Text & Titles",
		icon: LetterText,
		subtypes: ["Section Title", "Text Block"],
	},
]

// add more widget types as needed
export type WidgetType = (typeof widgets)[number]["type"]
export type WidgetSubtype = (typeof widgets)[number]["subtypes"][number]
