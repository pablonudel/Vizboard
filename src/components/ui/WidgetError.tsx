import { AlertCircle } from "lucide-react"
import { cn } from "@/lib/utils"

interface WidgetErrorProps {
	type: "configuration" | "fetch" | "no-data" | "offline" | "loading" | "error"
	title?: string
	description?: string
	message?: string // Deprecated: use title/description instead
	className?: string
}

export function WidgetError({
	type,
	title,
	description,
	message, // Deprecated: use title/description instead
	className,
}: WidgetErrorProps) {
	const getDefaultContent = () => {
		switch (type) {
			case "configuration":
				return {
					title: "Configuration incomplete",
					description: "Widget configuration needs to be completed.",
				}
			case "fetch":
			case "error":
				return {
					title: "Unable to load data",
					description: "Please try again later.",
				}
			case "no-data":
				return {
					title: "No data available",
					description: "There is no data to display.",
				}
			case "offline":
				return {
					title: "You are offline",
					description: "Please check your internet connection.",
				}
			case "loading":
				return {
					title: "Loading...",
					description: "Please wait while data is being loaded.",
				}
			default:
				return {
					title: "Something went wrong",
					description: "An unexpected error occurred.",
				}
		}
	}

	const defaultContent = getDefaultContent()
	const displayTitle = title || defaultContent.title
	const displayDescription =
		description || message || defaultContent.description

	return (
		<div
			className={cn("text-muted-foreground w-full text-center p-4", className)}>
			<AlertCircle className='h-8 w-8 mx-auto mb-2 opacity-50' />
			<h3 className='text-sm font-medium mb-1'>{displayTitle}</h3>
			{displayDescription && (
				<p className='text-xs opacity-75'>{displayDescription}</p>
			)}
		</div>
	)
}
