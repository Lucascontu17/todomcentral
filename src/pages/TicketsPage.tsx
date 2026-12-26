import { useCallback, useEffect, useState } from 'react'
import { api, type SupportTicket } from '@/api'
import { useAuth } from '@/auth/AuthProvider'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { formatMoney } from '@/lib/format'

export default function TicketsPage() {
  const { isPartner } = useAuth()
  const [tickets, setTickets] = useState<SupportTicket[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setTickets(await api.listTickets())
  }, [])

  useEffect(() => {
    load()
      .catch((e) => setError((e as Error).message))
      .finally(() => setLoading(false))
  }, [load])

  async function handleAccredit(id: string) {
    await api.accreditTicket(id)
    await load()
  }

  return (
    <main className="p-6">
      <h1 className="mb-6 text-2xl font-bold">Tickets de pago manual</h1>
      {loading && <p className="text-muted-foreground">Cargando…</p>}
      {error && <p className="text-destructive">{error}</p>}

      {!loading && !error && tickets.length === 0 && (
        <p className="text-sm text-muted-foreground">Sin tickets.</p>
      )}

      {!loading &&
        !error &&
        tickets.map((t) => (
          <Card key={t.id} className="mb-3">
            <CardContent className="py-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium">{t.subject ?? 'Pago manual'}</p>
                  <p className="text-xs text-muted-foreground">
                    Monto: {formatMoney(t.amountArs)} · Estado: {t.status}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  {t.receiptUrl && (
                    <a href={t.receiptUrl} target="_blank" rel="noreferrer" className="text-sm text-primary hover:underline">
                      Comprobante
                    </a>
                  )}
                  {!isPartner && t.status === 'open' && (
                    <Button size="sm" onClick={() => handleAccredit(t.id)}>
                      Acreditar
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
    </main>
  )
}
