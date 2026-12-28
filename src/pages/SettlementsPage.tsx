import { useCallback, useEffect, useState } from 'react'
import { api, type Settlement } from '@/api'
import { useAuth } from '@/auth/AuthProvider'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { formatMoney, formatDate } from '@/lib/format'

const STATUS_LABEL: Record<Settlement['status'], string> = {
  pending: 'Pendiente',
  paid: 'Pagada',
  overdue: 'Vencida',
  blocked: 'Bloqueada',
}

const FILTERS: { value: '' | 'pending' | 'overdue'; label: string }[] = [
  { value: '', label: 'Todas' },
  { value: 'pending', label: 'Pendientes' },
  { value: 'overdue', label: 'Vencidas' },
]

export default function SettlementsPage() {
  const { isPartner } = useAuth()
  const [settlements, setSettlements] = useState<Settlement[]>([])
  const [filter, setFilter] = useState<'' | 'pending' | 'overdue'>('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setSettlements(await api.listSettlements(filter || undefined))
  }, [filter])

  useEffect(() => {
    setLoading(true)
    setError(null)
    load()
      .catch((e) => setError((e as Error).message))
      .finally(() => setLoading(false))
  }, [load])

  async function handleMarkPaid(id: string) {
    await api.markSettlementPaid(id)
    await load()
  }

  return (
    <main className="p-6">
      <h1 className="mb-6 text-2xl font-bold">Liquidaciones</h1>

      <div className="mb-4 flex gap-2">
        {FILTERS.map((f) => (
          <Button
            key={f.value}
            size="sm"
            variant={filter === f.value ? 'default' : 'outline'}
            onClick={() => setFilter(f.value)}
          >
            {f.label}
          </Button>
        ))}
      </div>

      {loading && <p className="text-muted-foreground">Cargando…</p>}
      {error && <p className="text-destructive">{error}</p>}

      {!loading && !error && settlements.length === 0 && (
        <p className="text-sm text-muted-foreground">Sin liquidaciones.</p>
      )}

      {!loading &&
        !error &&
        settlements.map((s) => (
          <Card key={s.id} className="mb-3">
            <CardContent className="py-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium">
                    {s.period} · {s.ownerUserId.slice(0, 8)}…
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Comisión: {formatMoney(s.totalCommissionArs)} · {s.bookingCount} reservas · Vence: {formatDate(s.dueDate)} ·{' '}
                    {STATUS_LABEL[s.status]}
                  </p>
                </div>
                {!isPartner && (s.status === 'pending' || s.status === 'overdue') && (
                  <Button size="sm" onClick={() => handleMarkPaid(s.id)}>
                    Marcar pagada
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
    </main>
  )
}
