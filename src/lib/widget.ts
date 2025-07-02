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
		type: "datatables",
		icon: Table2,
		subtypes: ["simple_dataTable", "integrated_dataTable"],
	},
	{
		type: "area_charts",
		icon: ChartArea,
		subtypes: ["basic_area", "linear_area", "step_area"],
	},
	{
		type: "bar_charts",
		icon: ChartColumnIncreasing,
		subtypes: ["basic_bar", "stacked_bar", "horizontal_bar"],
	},
	{
		type: "line_charts",
		icon: ChartSpline,
		subtypes: ["basic_line", "linear_line", "step_line"],
	},
	{
		type: "pie_charts",
		icon: ChartPie,
		subtypes: ["basic_pie", "donut_pie", "stacked_pie"],
	},
	{
		type: "text_titles",
		icon: LetterText,
		subtypes: ["section_title", "text_block"],
	},
]

// add more widget types as needed
export type WidgetType = (typeof widgets)[number]["type"]
export type WidgetSubtype = (typeof widgets)[number]["subtypes"][number]
