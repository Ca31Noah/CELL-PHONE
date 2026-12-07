import { createBrowserRouter } from 'react-router-dom'

import { AppLayout } from '@/components/layout/AppLayout'
import { LoginPage } from '@/features/auth/LoginPage'
import { DashboardPage } from '@/features/dashboard/DashboardPage'
import { NotFoundPage } from '@/features/errors/NotFoundPage'
import { InventoryPage } from '@/features/inventory/InventoryPage'
import { ModelosPage } from '@/features/inventory/ModelosPage'
import { UnitFormPage } from '@/features/inventory/UnitFormPage'
import { NewSalePage } from '@/features/sales/NewSalePage'
import { SalesPage } from '@/features/sales/SalesPage'
import { ProtectedRoute } from '@/routes/ProtectedRoute'

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { index: true, element: <DashboardPage /> },
          { path: 'inventario', element: <InventoryPage /> },
          { path: 'inventario/nueva', element: <UnitFormPage /> },
          { path: 'inventario/modelos', element: <ModelosPage /> },
          { path: 'inventario/:unidadId/editar', element: <UnitFormPage /> },
          { path: 'ventas', element: <SalesPage /> },
          { path: 'ventas/nueva', element: <NewSalePage /> },
        ],
      },
    ],
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
])
