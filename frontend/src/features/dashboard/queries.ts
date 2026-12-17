import { useQuery } from '@tanstack/react-query'

import { fetchDashboard } from './api'

export const dashboardKeys = {
  resumen: ['dashboard'] as const,
}

export function useDashboard() {
  return useQuery({
    queryKey: dashboardKeys.resumen,
    queryFn: fetchDashboard,
  })
}
