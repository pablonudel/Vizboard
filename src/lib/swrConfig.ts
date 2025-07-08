import { REVALIDATE_SECONDS } from "@/lib/revalidate"

/**
 * Unified SWR configuration used across all widgets
 * This ensures consistent caching, retry, and revalidation behavior
 */
export const WIDGET_SWR_CONFIG = {
	revalidateOnFocus: false,
	revalidateOnReconnect: true,
	dedupingInterval: 2000,
	errorRetryCount: 2,
	shouldRetryOnError: (error: { status?: number }) =>
		(error.status ?? 0) >= 500,
	refreshInterval: REVALIDATE_SECONDS * 1000,
} as const

/**
 * SWR configuration for widgets that should not persist data when offline
 * Useful for error handling scenarios where fresh data is critical
 */
export const WIDGET_SWR_CONFIG_NO_PERSIST = {
	...WIDGET_SWR_CONFIG,
	keepPreviousData: false,
	fallbackData: undefined,
} as const

/**
 * Strict SWR configuration for critical data widgets
 * Prevents showing stale data and ensures fresh data only
 */
export const WIDGET_SWR_CONFIG_STRICT = {
	...WIDGET_SWR_CONFIG,
	keepPreviousData: false,
	fallbackData: undefined,
	revalidateIfStale: false,
} as const
