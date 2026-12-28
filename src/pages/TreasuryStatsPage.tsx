import { useCallback, useEffect, useState } from 'react'
import { api, type TreasuryStats } from '@/api'
import { Card, CardContent } from '@/components/ui/card'
import { formatMoney } from '@/lib/format'

function Kpi({ label, value }: { label: string; value: number }) {
  return (
    <Card>
      <CardContent className="py-4">
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="mt-1 text-2xl font-bold">{formatMoney(value)}</p>
      </CardContent>
    </Card>
  )
}

function CountKpi({ label, value }: { label: string; value: number }) {
  return (
    <Card>
      <CardContent className="py-4">
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="mt-1 text-2xl font-bold">{value.toLocaleString('es-AR')}</p>
      </CardContent>
    </Card>
  )
}

export default function TreasuryStatsPage() {
  const [stats, setStats] = useState<TreasuryStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setStats(await api.getTreasuryStats())
  }, [])

  useEffect(() => {
    setLoading(true)
    setError(null)
    load()
      .catch((e) => setError((e as Error).message))
      .finally(() => setLoading(false))
  }, [load])

  return (
    <main className="p-6">
      <h1 className="mb-6 text-2xl font-bold">Estadísticas económicas</h1>

      {loading && <p className="text-muted-foreground">Cargando…</p>}
      {error && <p className="text-destructive">{error}</p>}

      {!loading && !error && stats && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <CountKpi label="Reservas tomadas en la plataforma" value={stats.total_bookings} />
          <Kpi label="Total bruto cobrado" value={stats.total_gross_ars} />
          <Kpi label="Comisiones Mercado Pago" value={stats.total_fees_ars} />
          <Kpi label="Total neto" value={stats.total_net_ars} />

          <Kpi label="Bóveda acumulada (10%)" value={stats.vault_total_ars} />
          <Kpi label="Bóveda disponible" value={stats.vault_available_ars} />
          <Kpi label="Bóveda en maduración" value={stats.vault_pending_ars} />

          <Kpi label="Disponible de socios" value={stats.partners_available_ars} />
          <Kpi label="Socios en maduración" value={stats.partners_pending_ars} />
          <Kpi label="En proceso de transferencia" value={stats.total_locked_ars} />

          <Kpi label="Total retirado" value={stats.total_withdrawn_ars} />
        </div>
      )}
    </main>
  )
}
