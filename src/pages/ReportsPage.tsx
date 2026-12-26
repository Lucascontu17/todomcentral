import { useCallback, useEffect, useState } from 'react'
import { api, type Report } from '@/api'
import { useAuth } from '@/auth/AuthProvider'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { formatDate } from '@/lib/format'

const STATUS_LABEL: Record<Report['status'], string> = {
  open: 'Abierta',
  reviewed: 'En revisión',
  resolved: 'Resuelta',
  dismissed: 'Descartada',
}

export default function ReportsPage() {
  const { isPartner } = useAuth()
  const [reports, setReports] = useState<Report[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setReports(await api.listReports())
  }, [])

  useEffect(() => {
    load()
      .catch((e) => setError((e as Error).message))
      .finally(() => setLoading(false))
  }, [load])

  async function handleUpdate(id: string, status: Report['status'], blockTarget = false) {
    await api.updateReport(id, status, blockTarget)
    await load()
  }

  return (
    <main className="p-6">
      <h1 className="mb-6 text-2xl font-bold">Denuncias</h1>
      {loading && <p className="text-muted-foreground">Cargando…</p>}
      {error && <p className="text-destructive">{error}</p>}

      {!loading && !error && reports.length === 0 && (
        <p className="text-sm text-muted-foreground">Sin denuncias.</p>
      )}

      {!loading &&
        !error &&
        reports.map((r) => (
          <Card key={r.id} className="mb-3">
            <CardContent className="py-3">
              <p className="text-sm">{r.reason}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Objetivo: {r.targetType} ({r.targetId.slice(0, 8)}…) · {formatDate(r.createdAt)} ·{' '}
                <span className="font-medium">{STATUS_LABEL[r.status]}</span>
              </p>
              {!isPartner && r.status === 'open' && (
                <div className="mt-2 flex gap-2">
                  <Button size="sm" onClick={() => handleUpdate(r.id, 'resolved', true)}>
                    Resolver + bloquear
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => handleUpdate(r.id, 'dismissed')}>
                    Descartar
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
    </main>
  )
}
