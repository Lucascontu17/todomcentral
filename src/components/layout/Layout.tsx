import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '@/auth/AuthProvider'
import { Button } from '@/components/ui/button'

const NAV: { to: string; label: string; end?: boolean; roles: string[] }[] = [
  { to: '/', label: 'Dashboard', end: true, roles: ['admin', 'partner'] },
  { to: '/wallet', label: 'Wallet', roles: ['partner'] },
  { to: '/settings', label: 'Configuración', roles: ['admin', 'partner'] },
  { to: '/reports', label: 'Denuncias', roles: ['admin', 'partner'] },
  { to: '/tickets', label: 'Tickets', roles: ['admin', 'partner'] },
  { to: '/gestoria', label: 'Gestoría', roles: ['admin', 'partner'] },
  { to: '/settlements', label: 'Liquidaciones', roles: ['admin', 'partner'] },
  { to: '/logs', label: 'Logs', roles: ['admin', 'partner'] },
  { to: '/treasury/stats', label: 'Estadísticas', roles: ['admin', 'partner', 'economi'] },
  { to: '/treasury/payouts', label: 'Tesorería', roles: ['economi'] },
]

export default function Layout() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const role = user?.role ?? ''

  const items = NAV.filter((item) => item.roles.includes(role))

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <aside className="w-56 shrink-0 border-r border-border">
        <div className="px-4 py-4 text-lg font-bold">TodoMovil · Central</div>
        <nav className="flex flex-col gap-1 px-2">
          {items.map((item) => (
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
        </header>
        <Outlet />
      </div>
    </div>
  )
}
