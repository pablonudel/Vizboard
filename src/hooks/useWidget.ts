import { Widget } from '@prisma/client';
import useSWR from 'swr';

// Fetch a single widget by ID
const fetchWidget = async (widgetId: string): Promise<Widget> => {
  const res = await fetch(`/api/widgets/${widgetId}`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
  });
  if (!res.ok) throw new Error('Failed to fetch widget');
  const data = await res.json();
  return data.widget;
};

export function useWidget(widgetId: string | null) {
  const { data, error, isLoading, mutate: mutateWidget } = useSWR(
    widgetId ? [`/api/widgets/${widgetId}`, widgetId] : null,
    () => fetchWidget(widgetId!),
    { 
      refreshInterval: 0, // No auto-refresh, manual refresh only
      revalidateOnFocus: false, // Don't refetch on window focus
      revalidateOnReconnect: false, // Don't refetch on reconnect
      dedupingInterval: 100, // Shorter deduping interval for faster updates
    }
  );
  
  // Function to force refresh the widget data
  const refreshWidget = async () => {
    if (widgetId) {
      console.log('🔄 useWidget: Forcing refresh for widget', widgetId);
      await mutateWidget();
    }
  };
  
  return {
    widget: data || null,
    isLoading,
    error,
    mutateWidget,
    refreshWidget,
  };
}
