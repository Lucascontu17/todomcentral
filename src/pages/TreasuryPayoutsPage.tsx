import { useCallback, useEffect, useRef, useState } from 'react'
import { api, type PayoutRequest } from '@/api'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { formatMoney, formatDate } from '@/lib/format'

const STATUS_LABEL: Record<PayoutRequest['status'], string> = {
  requested: 'Pendiente',
  paid: 'Pagada',
  rejected: 'Rechazada',
}

export default function TreasuryPayoutsPage() {
  const [requests, setRequests] = useState<PayoutRequest[]>([])
  const [filter, setFilter] = useState('requested')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [payTarget, setPayTarget] = useState<PayoutRequest | null>(null)
  const [rejectTarget, setRejectTarget] = useState<PayoutRequest | null>(null)
  const [receiptUrl, setReceiptUrl] = useState('')
  const [reference, setReference] = useState('')
  const [rejectReason, setRejectReason] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [busy, setBusy] = useState(false)
  const [modalError, setModalError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const load = useCallback(async () => {
    setRequests(await api.listPayoutRequests(filter || undefined))
  }, [filter])

  useEffect(() => {
    setLoading(true)
    setError(null)
    load()
      .catch((e) => setError((e as Error).message))
      .finally(() => setLoading(false))
  }, [load])

  function openPay(r: PayoutRequest) {
    setPayTarget(r)
    setReceiptUrl('')
    setReference('')
    setFile(null)
    setModalError(null)
  }

  function openReject(r: PayoutRequest) {
    setRejectTarget(r)
    setRejectReason('')
    setModalError(null)
  }

  async function uploadReceipt(): Promise<string> {
    if (file) {
      const presign = await api.presignUpload('receipt', file.type || 'application/pdf')
      await fetch(presign.uploadUrl, {
        method: 'PUT',
        headers: { 'Content-Type': file.type || 'application/pdf' },
        body: file,
      })
      return presign.publicUrl ?? presign.key
    }
    return receiptUrl
  }

  async function handlePay() {
    if (!payTarget || busy) return
    setBusy(true)
    setModalError(null)
    try {
      const url = await uploadReceipt()
      if (!url) {
        setModalError('Subí un comprobante o indicá su URL.')
        return
      }
      await api.payPayoutRequest(payTarget.id, {
        receipt_url: url,
        transfer_reference: reference || undefined,
      })
      setPayTarget(null)
      await load()
    } catch (e) {
      setModalError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  async function handleReject() {
    if (!rejectTarget || busy) return
    if (!rejectReason.trim()) {
      setModalError('El motivo es obligatorio.')
      return
    }
    setBusy(true)
    setModalError(null)
    try {
      await api.rejectPayoutRequest(rejectTarget.id, rejectReason.trim())
      setRejectTarget(null)
      await load()
    } catch (e) {
      setModalError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="p-6">
      <h1 className="mb-6 text-2xl font-bold">Tesorería · Solicitudes de retiro</h1>

      <div className="mb-4 flex gap-2">
        {(['requested', 'paid', 'rejected', ''] as const).map((s) => (
          <Button
            key={s}
            size="sm"
            variant={filter === s ? 'default' : 'outline'}
            onClick={() => setFilter(s)}
          >
            {s === '' ? 'Todas' : s === 'requested' ? 'Pendientes' : s === 'paid' ? 'Pagadas' : 'Rechazadas'}
          </Button>
        ))}
      </div>

      {loading && <p className="text-muted-foreground">Cargando…</p>}
      {error && <p className="text-destructive">{error}</p>}

      {!loading && !error && requests.length === 0 && (
        <p className="text-sm text-muted-foreground">Sin solicitudes.</p>
      )}

      {!loading &&
        !error &&
        requests.map((r) => (
          <Card key={r.id} className="mb-3">
            <CardContent className="py-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium">
                    {formatMoney(r.amountArs)} · {STATUS_LABEL[r.status]}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    CBU/Alias: {r.bankAliasOrCbu ?? '—'} · {formatDate(r.createdAt)}
                    {r.transferReference ? ` · Ref: ${r.transferReference}` : ''}
                  </p>
                  {r.rejectReason && <p className="text-xs text-destructive">Motivo: {r.rejectReason}</p>}
                </div>
                {r.status === 'requested' && (
                  <div className="flex shrink-0 gap-2">
                    <Button size="sm" onClick={() => openPay(r)}>
                      Marcar como pagado
                    </Button>
                    <Button size="sm" variant="destructive" onClick={() => openReject(r)}>
                      Rechazar
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}

      {payTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <Card className="w-full max-w-md">
            <CardContent className="py-6">
              <h2 className="mb-4 text-lg font-semibold">Marcar como pagado</h2>
              <p className="mb-3 text-sm text-muted-foreground">
                Retiro de {formatMoney(payTarget.amountArs)} a {payTarget.bankAliasOrCbu ?? '—'}
              </p>

              <label className="mb-1 block text-sm font-medium">Comprobante (R2)</label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,.pdf"
                className="mb-2 block w-full text-sm"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              />
              <p className="mb-2 text-xs text-muted-foreground">
                O pegá la URL del comprobante si ya fue subido.
              </p>
              <Input
                className="mb-3"
                placeholder="URL del comprobante"
                value={receiptUrl}
                onChange={(e) => setReceiptUrl(e.target.value)}
              />
              <Input
                className="mb-3"
                placeholder="Referencia de transferencia (opcional)"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
              />

              {modalError && <p className="mb-3 text-sm text-destructive">{modalError}</p>}

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setPayTarget(null)}>
                  Cancelar
                </Button>
                <Button onClick={handlePay} disabled={busy || (!file && !receiptUrl.trim())}>
                  {busy ? 'Procesando…' : 'Confirmar pago'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {rejectTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <Card className="w-full max-w-md">
            <CardContent className="py-6">
              <h2 className="mb-4 text-lg font-semibold">Rechazar retiro</h2>
              <Input
                className="mb-3"
                placeholder="Motivo del rechazo (obligatorio)"
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
              />
              {modalError && <p className="mb-3 text-sm text-destructive">{modalError}</p>}
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setRejectTarget(null)}>
                  Cancelar
                </Button>
                <Button variant="destructive" onClick={handleReject} disabled={busy || !rejectReason.trim()}>
                  {busy ? 'Procesando…' : 'Rechazar'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </main>
  )
}
