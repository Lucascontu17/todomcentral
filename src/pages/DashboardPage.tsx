import { Link } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

const LINKS = [
  { to: '/settings', title: 'Configuración', desc: 'Precios, comisiones y parámetros globales.' },
  { to: '/reports', title: 'Denuncias', desc: 'Moderación de usuarios y publicaciones.' },
  { to: '/tickets', title: 'Tickets', desc: 'Acreditación de pagos manuales.' },
  { to: '/gestoria', title: 'Gestoría', desc: 'Cotizaciones de gestoría.' },
  { to: '/settlements', title: 'Liquidaciones', desc: 'Morosos y liquidaciones de micros.' },
  { to: '/logs', title: 'Logs', desc: 'Auditoría de mensajería (Meta/SendGrid).' },
]

export default function DashboardPage() {
  return (
    <main className="p-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <p className="mt-1 text-sm text-muted-foreground">Panel de administración de TodoMovil.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {LINKS.map((l) => (
          <Link key={l.to} to={l.to}>
            <Card className="h-full transition-transform hover:-translate-y-0.5">
              <CardHeader>
                <CardTitle>{l.title}</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">{l.desc}</CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </main>
  )
}
