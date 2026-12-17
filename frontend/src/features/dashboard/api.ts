import { api } from '@/lib/api'

import type { DashboardResumen } from './types'

export async function fetchDashboard(): Promise<DashboardResumen> {
  const { data } = await api.get<DashboardResumen>('/api/dashboard')
  return data
}
