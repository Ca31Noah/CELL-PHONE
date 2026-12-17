import { createBrowserRouter } from 'react-router-dom'

import { AppLayout } from '@/components/layout/AppLayout'
import { LoginPage } from '@/features/auth/LoginPage'
import { DashboardPage } from '@/features/dashboard/DashboardPage'
import { NotFoundPage } from '@/features/errors/NotFoundPage'
import { InventoryPage } from '@/features/inventory/InventoryPage'
import { ModeloFormPage } from '@/features/inventory/ModeloFormPage'
import { ModelosPage } from '@/features/inventory/ModelosPage'
import { UnitFormPage } from '@/features/inventory/UnitFormPage'
import { OrderDetailPage } from '@/features/orders/OrderDetailPage'
import { OrdersPage } from '@/features/orders/OrdersPage'
import { NewSalePage } from '@/features/sales/NewSalePage'
import { ReceiptPage } from '@/features/sales/ReceiptPage'
import { SaleDetailPage } from '@/features/sales/SaleDetailPage'
import { SalesPage } from '@/features/sales/SalesPage'
import { CheckoutPage } from '@/features/store/CheckoutPage'
import { OrderStatusPage } from '@/features/store/OrderStatusPage'
import { ProductoPage } from '@/features/store/ProductoPage'
import { StoreLayout } from '@/features/store/StoreLayout'
import { StorePage } from '@/features/store/StorePage'
import { LegacyStoreRedirect } from '@/routes/LegacyStoreRedirect'
import { ProtectedRoute } from '@/routes/ProtectedRoute'

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    // Public storefront at the site root: customers do not need an account.
    path: '/',
    element: <StoreLayout />,
    children: [
      { index: true, element: <StorePage /> },
      { path: 'modelo/:modeloId', element: <ProductoPage /> },
      { path: 'checkout', element: <CheckoutPage /> },
      { path: 'pedido/:token', element: <OrderStatusPage /> },
    ],
  },
  {
    path: '/tienda/*',
    element: <LegacyStoreRedirect />,
  },
  {
    element: <ProtectedRoute />,
    children: [
      // The receipt prints on its own: no app layout around it.
      { path: 'ventas/:ventaId/recibo', element: <ReceiptPage /> },
      {
        element: <AppLayout />,
        children: [
          { path: 'panel', element: <DashboardPage /> },
          { path: 'inventario', element: <InventoryPage /> },
          { path: 'inventario/nueva', element: <UnitFormPage /> },
          { path: 'inventario/modelos', element: <ModelosPage /> },
          { path: 'inventario/modelos/:modeloId/editar', element: <ModeloFormPage /> },
          { path: 'inventario/:unidadId/editar', element: <UnitFormPage /> },
          { path: 'ventas', element: <SalesPage /> },
          { path: 'ventas/nueva', element: <NewSalePage /> },
          { path: 'ventas/:ventaId', element: <SaleDetailPage /> },
          { path: 'pedidos', element: <OrdersPage /> },
          { path: 'pedidos/:pedidoId', element: <OrderDetailPage /> },
        ],
      },
    ],
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
])
