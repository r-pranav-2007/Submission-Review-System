import { Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/useAuth.js'
import AppShell from './AppShell.jsx'
import PublicLayout from './PublicLayout.jsx'

export default function Layout() {
  const { user, loading } = useAuth()
  const { pathname } = useLocation()
  // Keyed by path, so each route fades in.
  const page = (
    <div key={pathname} className="route-fade">
      <Outlet />
    </div>
  )

  // While the session is being restored the routes show their own loader;
  // no frame yet, so neither one flashes before the other.
  if (loading) {
    return (
      <main id="main" className="boot">
        <Outlet />
      </main>
    )
  }
  if (user) {
    return (
      <AppShell>{page}</AppShell>
    )
  }
  return (
    <PublicLayout>{page}</PublicLayout>
  )
}
