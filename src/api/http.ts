import type {
  CentralApi,
  AdminUser,
  PlatformSetting,
  Report,
  ReportStatus,
  Settlement,
  SupportTicket,
  GestoriaRequest,
  NotificationLog,
  WalletSummary,
  WalletLotsPage,
  PayoutRequest,
  PresignResult,
  TreasuryStats,
} from './types'

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000'

async function getToken(): Promise<string | null> {
  const clerk = (
    window as unknown as { Clerk?: { session?: { getToken?: () => Promise<string | null> } } }
  ).Clerk
  try {
    return (await clerk?.session?.getToken?.()) ?? null
  } catch {
    return null
  }
}

async function request<T>(
  path: string,
  init: { method?: string; body?: unknown } = {},
): Promise<T> {
  const headers: Record<string, string> = {}
  const token = await getToken()
  if (token) headers.Authorization = `Bearer ${token}`
  const hasBody = init.body !== undefined
  if (hasBody) headers['Content-Type'] = 'application/json'

  const res = await fetch(`${BASE_URL}${path}`, {
    method: init.method ?? 'GET',
    headers,
    body: hasBody ? JSON.stringify(init.body) : undefined,
  })
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { error?: string } | null
    throw new Error(body?.error ?? `Error ${res.status} en ${path}`)
  }
  return (await res.json()) as T
}

export const httpApi: CentralApi = {
  getMe: async () => {
    const me = await request<{ user: AdminUser }>('/me')
    return me.user
  },
  listSettings: () => request<PlatformSetting[]>('/admin/settings'),
  updateSetting: (key, value) =>
    request<{ key: string; value: string }>(`/admin/settings/${key}`, { method: 'PATCH', body: { value } }),
  listReports: () => request<Report[]>('/admin/reports'),
  updateReport: (id, status: ReportStatus, blockTarget = false) =>
    request<Report>(`/admin/reports/${id}`, { method: 'PATCH', body: { status, blockTarget } }),
  listSettlements: (status) =>
    request<Settlement[]>(`/admin/settlements${status ? `?status=${status}` : ''}`),
  markSettlementPaid: (id) => request<Settlement>(`/admin/settlements/${id}/pay`, { method: 'POST' }),
  listTickets: () => request<SupportTicket[]>('/admin/support-tickets'),
  accreditTicket: (id) =>
    request<SupportTicket>(`/admin/support-tickets/${id}/accredit`, { method: 'POST' }),
  listGestoriaRequests: () => request<GestoriaRequest[]>('/admin/gestoria'),
  quoteGestoria: (id, quoteArs) =>
    request<GestoriaRequest>(`/admin/gestoria/${id}/quote`, { method: 'POST', body: { quoteArs } }),
  listNotificationLogs: () => request<NotificationLog[]>('/admin/notification-logs'),
  getWalletSummary: () => request<WalletSummary>('/admin/wallet/summary'),
  listWalletLots: (status, page = 1, limit = 20) => {
    const params = new URLSearchParams()
    if (status) params.set('status', status)
    params.set('page', String(page))
    params.set('limit', String(limit))
    return request<WalletLotsPage>(`/admin/wallet/lots?${params.toString()}`)
  },
  createPayoutRequest: (input) =>
    request<PayoutRequest>('/admin/wallet/payout-requests', { method: 'POST', body: input }),
  listPayoutRequests: (status) =>
    request<PayoutRequest[]>(`/admin/treasury/payout-requests${status ? `?status=${status}` : ''}`),
  payPayoutRequest: (id, input) =>
    request<PayoutRequest>(`/admin/treasury/payout-requests/${id}/pay`, { method: 'POST', body: input }),
  rejectPayoutRequest: (id, reason) =>
    request<PayoutRequest>(`/admin/treasury/payout-requests/${id}/reject`, { method: 'POST', body: { reason } }),
  presignUpload: (purpose, contentType) =>
    request<PresignResult>('/uploads/presign', { method: 'POST', body: { purpose, contentType } }),
  getTreasuryStats: () => request<TreasuryStats>('/admin/treasury/stats'),
}
