import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '@/auth/AuthProvider'
import { Button } from '@/components/ui/button'

const NAV = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/settings', label: 'Configuración' },
  { to: '/reports', label: 'Denuncias' },
  { to: '/tickets', label: 'Tickets' },
  { to: '/gestoria', label: 'Gestoría' },
  { to: '/settlements', label: 'Liquidaciones' },
  { to: '/logs', label: 'Logs' },
]

export default function Layout() {
  const { user, isAdmin, signOut } = useAuth()
  const navigate = useNavigate()

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <aside className="w-56 shrink-0 border-r border-border">
        <div className="px-4 py-4 text-lg font-bold">TodoMovil · Central</div>
        <nav className="flex flex-col gap-1 px-2">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `rounded-md px-3 py-2 text-sm ${
                  isActive ? 'bg-accent font-medium' : 'text-muted-foreground hover:text-foreground'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="flex-1">
        <header className="flex items-center justify-between border-b border-border px-6 py-3">
          <span className="text-sm text-muted-foreground">{user?.fullName ?? user?.email}</span>
          {isAdmin && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                signOut()
                navigate('/login')
              }}
            >
              Salir
            </Button>
          )}
        </header>
        <Outlet />
      </div>
    </div>
  )
}
