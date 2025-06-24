import useSWR, { mutate } from 'swr';

// Fetch widgets for a project (POST, projectId in body)
const fetchWidgets = async (projectId: string) => {
  const res = await fetch('/api/widgets', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ projectId }),
  });
  if (!res.ok) throw new Error('Failed to fetch widgets');
  return res.json();
};

export function useProjectWidgets(projectId: string) {
  const { data, error, isLoading, mutate: mutateWidgets } = useSWR(
    projectId ? ['/api/widgets', projectId] : null,
    () => fetchWidgets(projectId),
    { refreshInterval: 120000 } // 2 minutos
  );
  return {
    widgets: data?.widgets || [],
    orderedWidgetIds: data?.orderedWidgetIds || [],
    isLoading,
    error,
    mutateWidgets,
  };
}

// Helper to revalidate widgets after add/update/delete
export function revalidateProjectWidgets(projectId: string) {
  return mutate(['/api/widgets', projectId]);
}
