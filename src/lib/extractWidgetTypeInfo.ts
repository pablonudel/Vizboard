import { Widget } from "@/types/widgets"

/**
 * Normaliza el tipo y subtipo de un widget para que coincidan con los valores canónicos definidos en src/lib/widget.ts
 */
const extractWidgetTypeInfo = (widget: {
	type: string
	subtype?: string
	configs?: any
}): { type: string; subtype?: string } => {
	const dtType = String(widget.type || "").toLowerCase()
	if (
		["datatable", "datatables", "data tables", "data table"].includes(dtType)
	) {
		let subtype: string | undefined = undefined
		if ("subtype" in widget && typeof widget.subtype === "string") {
			subtype = widget.subtype
		} else if (
			widget.configs &&
			typeof widget.configs === "object" &&
			"subtype" in widget.configs &&
			typeof widget.configs.subtype === "string"
		) {
			subtype = widget.configs.subtype
		} else {
			subtype = "simple_dataTable"
		}
		return { type: "datatables", subtype }
	}
	if (["area_charts", "area charts"].includes(dtType)) {
		let subtype: string | undefined = undefined
		if ("subtype" in widget && typeof widget.subtype === "string") {
			subtype = widget.subtype
		} else if (
			widget.configs &&
			typeof widget.configs === "object" &&
			"subtype" in widget.configs &&
			typeof widget.configs.subtype === "string"
		) {
			subtype = widget.configs.subtype
		} else {
			subtype = "basic_area"
		}
		return { type: "area_charts", subtype }
	}
	if (["bar_charts", "bar charts"].includes(dtType)) {
		let subtype: string | undefined = undefined
		if ("subtype" in widget && typeof widget.subtype === "string") {
			subtype = widget.subtype
		} else if (
			widget.configs &&
			typeof widget.configs === "object" &&
			"subtype" in widget.configs &&
			typeof widget.configs.subtype === "string"
		) {
			subtype = widget.configs.subtype
		} else {
			subtype = "basic_bar"
		}
		return { type: "bar_charts", subtype }
	}
	if (["line_charts", "line charts"].includes(dtType)) {
		let subtype: string | undefined = undefined
		if ("subtype" in widget && typeof widget.subtype === "string") {
			subtype = widget.subtype
		} else if (
			widget.configs &&
			typeof widget.configs === "object" &&
			"subtype" in widget.configs &&
			typeof widget.configs.subtype === "string"
		) {
			subtype = widget.configs.subtype
		} else {
			subtype = "basic_line"
		}
		return { type: "line_charts", subtype }
	}
	if (["pie_charts", "pie charts"].includes(dtType)) {
		let subtype: string | undefined = undefined
		if ("subtype" in widget && typeof widget.subtype === "string") {
			subtype = widget.subtype
		} else if (
			widget.configs &&
			typeof widget.configs === "object" &&
			"subtype" in widget.configs &&
			typeof widget.configs.subtype === "string"
		) {
			subtype = widget.configs.subtype
		} else {
			subtype = "basic_pie"
		}
		return { type: "pie_charts", subtype }
	}
	if (
		[
			"text_titles",
			"text titles",
			"text",
			"title",
			"section_title",
			"section title",
		].includes(dtType)
	) {
		let subtype: string | undefined = undefined
		if ("subtype" in widget && typeof widget.subtype === "string") {
			subtype = widget.subtype
		} else if (
			widget.configs &&
			typeof widget.configs === "object" &&
			"subtype" in widget.configs &&
			typeof widget.configs.subtype === "string"
		) {
			subtype = widget.configs.subtype
		} else {
			subtype = "section_title"
		}
		return { type: "text_titles", subtype }
	}
	// fallback
	return { type: widget.type, subtype: widget.subtype }
}

export default extractWidgetTypeInfo
