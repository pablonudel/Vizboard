"use client"

import * as React from "react"
import { useEffect, useRef } from "react"

interface ForcedDarkThemeProps {
	children: React.ReactNode
}

// Component that forces dark mode for its children by

export function ForcedDarkTheme({ children }: ForcedDarkThemeProps) {
	const cleanupRef = useRef<(() => void) | null>(null)

	useEffect(() => {
		// Store original values at mount time
		const originalClasses = Array.from(document.documentElement.classList)
		const originalTheme = document.documentElement.getAttribute("data-theme")
		const originalColorScheme = document.documentElement.style.colorScheme

		// Force dark mode immediately
		const applyDarkMode = () => {
			document.documentElement.classList.add("dark")
			document.documentElement.classList.remove("light")
			document.documentElement.setAttribute("data-theme", "dark")
			document.documentElement.style.colorScheme = "dark"
		}

		applyDarkMode()

		// Create a MutationObserver to prevent theme changes
		const observer = new MutationObserver((mutations) => {
			mutations.forEach((mutation) => {
				if (mutation.type === "attributes") {
					const element = mutation.target as HTMLElement
					if (element === document.documentElement) {
						// Re-apply dark mode if it was changed
						if (
							mutation.attributeName === "class" &&
							!element.classList.contains("dark")
						) {
							element.classList.add("dark")
							element.classList.remove("light")
						}
						if (
							mutation.attributeName === "data-theme" &&
							element.getAttribute("data-theme") !== "dark"
						) {
							element.setAttribute("data-theme", "dark")
						}
						if (
							mutation.attributeName === "style" &&
							element.style.colorScheme !== "dark"
						) {
							element.style.colorScheme = "dark"
						}
					}
				}
			})
		})

		observer.observe(document.documentElement, {
			attributes: true,
			attributeFilter: ["class", "data-theme", "style"],
		})

		// Store cleanup function
		const cleanup = () => {
			observer.disconnect()

			// Always restore original values when unmounting
			document.documentElement.className = originalClasses.join(" ")

			if (originalTheme) {
				document.documentElement.setAttribute("data-theme", originalTheme)
			} else {
				document.documentElement.removeAttribute("data-theme")
			}

			if (originalColorScheme) {
				document.documentElement.style.colorScheme = originalColorScheme
			} else {
				document.documentElement.style.removeProperty("color-scheme")
			}
		}

		cleanupRef.current = cleanup

		// Return cleanup function
		return cleanup
	}, [])

	return <>{children}</>
}
