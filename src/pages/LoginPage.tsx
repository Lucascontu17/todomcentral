import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth, type CentralRole } from '@/auth/AuthProvider'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

const ROLES: { role: CentralRole; label: string; desc: string }[] = [
  { role: 'partner', label: 'Socio', desc: 'Ve todo en solo lectura + solicita retiros' },
  { role: 'economi', label: 'Economía', desc: 'Tesorería y estadísticas económicas' },
  { role: 'admin', label: 'Admin', desc: 'Configura y opera todo el panel' },
]

export default function LoginPage() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState<CentralRole | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function handleSignIn(role: CentralRole) {
    setLoading(role)
    setError(null)
    try {
      await signIn(role)
      navigate('/')
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(null)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>TodoMovil · Central (demo)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">Elegí un rol para explorar el panel.</p>
          {error && <p className="text-sm text-destructive">{error}</p>}
          {ROLES.map((r) => (
            <Button
              key={r.role}
              className="w-full"
              variant={r.role === 'partner' ? 'default' : 'outline'}
              onClick={() => handleSignIn(r.role)}
              disabled={loading !== null}
            >
              {loading === r.role ? 'Ingresando…' : `${r.label} — ${r.desc}`}
            </Button>
          ))}
        </CardContent>
      </Card>
    </main>
  )
}
