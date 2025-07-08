import { useState, useEffect } from "react"

/**
 * Hook to detect online/offline status
 * Returns true when online, false when offline
 */
export function useOnlineStatus(): boolean {
	const [isOnline, setIsOnline] = useState(() => {
		// Initial state from navigator.onLine if available
		if (typeof navigator !== "undefined") {
			return navigator.onLine
		}
		// Default to online for SSR
		return true
	})

	useEffect(() => {
		// Only run on client side
		if (typeof window === "undefined") return

		const handleOnline = () => setIsOnline(true)
		const handleOffline = () => setIsOnline(false)

		window.addEventListener("online", handleOnline)
		window.addEventListener("offline", handleOffline)

		// Cleanup
		return () => {
			window.removeEventListener("online", handleOnline)
			window.removeEventListener("offline", handleOffline)
		}
	}, [])

	return isOnline
}
