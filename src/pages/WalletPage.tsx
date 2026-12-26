import { useCallback, useEffect, useState } from 'react'
import { api, type WalletSummary, type WalletLot } from '@/api'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { formatMoney, formatDate } from '@/lib/format'

const SOURCE_LABEL: Record<WalletLot['sourceType'], string> = {
  auction_slot: 'Subastas',
  agency_plan: 'Planes',
  bus_settlement: 'Micros',
  refund: 'Reembolso',
}

const STATUS_LABEL: Record<WalletLot['status'], string> = {
  pending: 'Pendiente',
  released: 'Liberado',
}

function KpiCard({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <Card>
      <CardContent className="py-4">
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="mt-1 text-2xl font-bold">{value}</p>
        {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
      </CardContent>
    </Card>
  )
}

export default function WalletPage() {
  const [summary, setSummary] = useState<WalletSummary | null>(null)
  const [lots, setLots] = useState<WalletLot[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [showModal, setShowModal] = useState(false)
  const [amount, setAmount] = useState('')
  const [alias, setAlias] = useState('')
  const [sending, setSending] = useState(false)
  const [modalError, setModalError] = useState<string | null>(null)

  const LIMIT = 10

  const load = useCallback(async () => {
    setError(null)
    const [s, lotsPage] = await Promise.all([
      api.getWalletSummary(),
      api.listWalletLots(statusFilter || undefined, page, LIMIT),
    ])
    setSummary(s)
    setLots(lotsPage.items)
    setTotal(lotsPage.total)
  }, [statusFilter, page])

  useEffect(() => {
    setLoading(true)
    load()
      .catch((e) => setError((e as Error).message))
      .finally(() => setLoading(false))
  }, [load])

  function openModal() {
    setAmount('')
    setAlias('')
    setModalError(null)
    setShowModal(true)
  }

  const available = summary?.available_balance ?? 0
  const amountNum = amount === '' ? 0 : Number(amount)
  const amountInvalid = !Number.isFinite(amountNum) || amountNum <= 0 || amountNum > available

  async function handleSubmit() {
    if (amountInvalid || sending) return
    setSending(true)
    setModalError(null)
    try {
      await api.createPayoutRequest({
        amount_ars: amountNum,
        bank_alias_or_cbu: alias || undefined,
      })
      setShowModal(false)
      await load()
    } catch (e) {
      setModalError((e as Error).message)
    } finally {
      setSending(false)
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / LIMIT))

  return (
    <main className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Wallet y retiros 45/45/10</h1>
        <Button onClick={openModal} disabled={!summary}>
          Solicitar retiro
        </Button>
      </div>

      {loading && <p className="text-muted-foreground">Cargando…</p>}
      {error && <p className="text-destructive">{error}</p>}

      {!loading && !error && summary && (
        <>
          <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-4">
            <Card className="border-primary">
              <CardContent className="py-4">
                <p className="text-sm text-muted-foreground">Disponible hoy</p>
                <p className="mt-1 text-2xl font-bold">{formatMoney(summary.available_balance)}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Retirado histórico: {formatMoney(summary.total_withdrawn)}
                </p>
              </CardContent>
            </Card>
            <KpiCard
              label="Mañana disponible"
              value={formatMoney(summary.projected_tomorrow_total)}
              hint={`+${formatMoney(summary.releasing_tomorrow)} mañana`}
            />
            <KpiCard label="Pendiente (35 días)" value={formatMoney(summary.pending_balance)} />
            <KpiCard label="En proceso de transferencia" value={formatMoney(summary.locked_for_payout)} />
          </div>

          <Card className="mb-6">
            <CardContent className="py-4">
              <h2 className="mb-3 text-sm font-semibold">Próximas liberaciones diarias</h2>
              {summary.next_releases.length === 0 ? (
                <p className="text-sm text-muted-foreground">Sin liberaciones próximas.</p>
              ) : (
                <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3">
                  {summary.next_releases.map((r) => (
                    <li key={r.date} className="flex justify-between rounded-md border border-border px-3 py-2">
                      <span className="text-sm">{formatDate(r.date)}</span>
                      <span className="text-sm font-medium">{formatMoney(r.amount_ars)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <div className="mb-4 flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold">Lotes</span>
            {(['', 'pending', 'released'] as const).map((s) => (
              <Button
                key={s}
                size="sm"
                variant={statusFilter === s ? 'default' : 'outline'}
                onClick={() => {
                  setPage(1)
                  setStatusFilter(s)
                }}
              >
                {s === '' ? 'Todos' : s === 'pending' ? 'Pendiente' : 'Liberado'}
              </Button>
            ))}
          </div>

          {lots.length === 0 ? (
            <p className="text-sm text-muted-foreground">Sin movimientos.</p>
          ) : (
            <div className="overflow-x-auto rounded-lg border border-border">
              <table className="w-full text-sm">
                <thead className="bg-muted text-left">
                  <tr>
                    <th className="px-3 py-2">Cobro</th>
                    <th className="px-3 py-2">Origen</th>
                    <th className="px-3 py-2 text-right">Bruto</th>
                    <th className="px-3 py-2 text-right">Comisión MP</th>
                    <th className="px-3 py-2 text-right">Neto</th>
                    <th className="px-3 py-2 text-right">Tu 45%</th>
                    <th className="px-3 py-2">Liberación</th>
                    <th className="px-3 py-2">Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {lots.map((l) => (
                    <tr key={l.id} className="border-t border-border">
                      <td className="px-3 py-2">{formatDate(l.paidAt)}</td>
                      <td className="px-3 py-2">{SOURCE_LABEL[l.sourceType]}</td>
                      <td className="px-3 py-2 text-right">{formatMoney(l.grossArs)}</td>
                      <td className="px-3 py-2 text-right">{formatMoney(l.mpFeeArs)}</td>
                      <td className="px-3 py-2 text-right">{formatMoney(l.netArs)}</td>
                      <td className="px-3 py-2 text-right font-medium">{formatMoney(l.partnerShareArs)}</td>
                      <td className="px-3 py-2">{formatDate(l.releaseAt)}</td>
                      <td className="px-3 py-2">{STATUS_LABEL[l.status]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {totalPages > 1 && (
            <div className="mt-3 flex items-center gap-2">
              <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                Anterior
              </Button>
              <span className="text-sm text-muted-foreground">
                Página {page} de {totalPages}
              </span>
              <Button
                size="sm"
                variant="outline"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Siguiente
              </Button>
            </div>
          )}
        </>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <Card className="w-full max-w-md">
            <CardContent className="py-6">
              <h2 className="mb-4 text-lg font-semibold">Solicitar retiro</h2>
              <p className="mb-3 text-sm text-muted-foreground">
                Disponible: <span className="font-medium">{formatMoney(available)}</span>
              </p>

              <div className="mb-3 flex gap-2">
                <Input
                  type="number"
                  min="0"
                  placeholder="Monto en ARS"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
                <Button variant="outline" onClick={() => setAmount(String(available))}>
                  Retirar máximo
                </Button>
              </div>

              <Input
                className="mb-3"
                placeholder="Alias o CBU"
                value={alias}
                onChange={(e) => setAlias(e.target.value)}
              />

              {amount !== '' && amountNum > available && (
                <p className="mb-3 text-sm text-destructive">
                  El monto supera tu saldo disponible ({formatMoney(available)}).
                </p>
              )}
              {modalError && <p className="mb-3 text-sm text-destructive">{modalError}</p>}

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setShowModal(false)}>
                  Cancelar
                </Button>
                <Button onClick={handleSubmit} disabled={amountInvalid || sending}>
                  {sending ? 'Enviando…' : 'Solicitar'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </main>
  )
}
