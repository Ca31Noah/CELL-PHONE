import { Navigate, useParams } from 'react-router-dom'

// Keeps old storefront links (including shared order links) working after the
// storefront moved from /tienda to the site root.
export function LegacyStoreRedirect() {
  const rest = useParams()['*'] ?? ''

  return <Navigate to={`/${rest}`} replace />
}
