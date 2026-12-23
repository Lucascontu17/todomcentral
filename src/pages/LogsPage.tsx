import { useCallback, useEffect, useState } from 'react'
import { api, type NotificationLog } from '@/api'
import { Card, CardContent } from '@/components/ui/card'
import { formatDate } from '@/lib/format'

export default function LogsPage() {
  const [logs, setLogs] = useState<NotificationLog[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLogs(await api.listNotificationLogs())
  }, [])

  useEffect(() => {
    load()
      .catch((e) => setError((e as Error).message))
      .finally(() => setLoading(false))
  }, [load])

  return (
    <main className="p-6">
      <h1 className="mb-6 text-2xl font-bold">Logs de mensajería</h1>
      {loading && <p className="text-muted-foreground">Cargando…</p>}
      {error && <p className="text-destructive">{error}</p>}

      {!loading && !error && logs.length === 0 && (
        <p className="text-sm text-muted-foreground">Sin logs.</p>
      )}

      {!loading &&
        !error &&
        logs.map((l) => (
          <Card key={l.id} className="mb-3">
            <CardContent className="py-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium">
                    {l.channel} · {l.template ?? '—'}
                  </p>
                  <p className="text-xs text-muted-foreground">Destinatario: {l.recipient}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-medium">{l.status}</p>
                  <p className="text-xs text-muted-foreground">{formatDate(l.createdAt)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
    </main>
  )
}
