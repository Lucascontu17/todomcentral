import { useCallback, useEffect, useState } from 'react'
import { api, type GestoriaRequest } from '@/api'
import { useAuth } from '@/auth/AuthProvider'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { formatDate } from '@/lib/format'

function GestoriaRow({
  req,
  onQuote,
  readOnly,
}: {
  req: GestoriaRequest
  onQuote: (id: string, quoteArs: string) => Promise<void>
  readOnly: boolean
}) {
  const [quote, setQuote] = useState('')

  return (
    <Card className="mb-3">
      <CardContent className="py-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex-1">
            <p className="text-sm">Vehículo: {req.vehicleId.slice(0, 8)}…</p>
            <p className="text-xs text-muted-foreground">
              Estado: {req.status} · {formatDate(req.createdAt)}
            </p>
            {req.quoteArs && <p className="text-xs text-muted-foreground">Cotización: ${req.quoteArs}</p>}
          </div>
          {req.status === 'requested' && !readOnly ? (
            <div className="flex items-center gap-2">
              <Input
                value={quote}
                onChange={(e) => setQuote(e.target.value)}
                placeholder="Cotización ($)"
                className="w-32"
              />
              <Button size="sm" onClick={() => onQuote(req.id, quote)} disabled={!quote}>
                Cotizar
              </Button>
            </div>
          ) : req.status === 'requested' ? (
            <span className="text-xs text-muted-foreground">Pendiente de cotización</span>
          ) : (
            <span className="text-xs text-muted-foreground">Enviada por WhatsApp</span>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

export default function GestoriaPage() {
  const { isPartner } = useAuth()
  const [requests, setRequests] = useState<GestoriaRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setRequests(await api.listGestoriaRequests())
  }, [])

  useEffect(() => {
    load()
      .catch((e) => setError((e as Error).message))
      .finally(() => setLoading(false))
  }, [load])

  async function handleQuote(id: string, quoteArs: string) {
    await api.quoteGestoria(id, quoteArs)
    await load()
  }

  return (
    <main className="p-6">
      <h1 className="mb-6 text-2xl font-bold">Gestoría</h1>
      {loading && <p className="text-muted-foreground">Cargando…</p>}
      {error && <p className="text-destructive">{error}</p>}

      {!loading && !error && requests.length === 0 && (
        <p className="text-sm text-muted-foreground">Sin solicitudes de gestoría.</p>
      )}

      {!loading &&
        !error &&
        requests.map((r) => <GestoriaRow key={r.id} req={r} onQuote={handleQuote} readOnly={isPartner} />)}
    </main>
  )
}
