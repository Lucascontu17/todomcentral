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
} from './types'
import { getToken } from '@/auth/token'

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000'

function headers(withBody = false): Record<string, string> {
  const h: Record<string, string> = {}
  const token = getToken()
  if (token) h.Authorization = `Bearer ${token}`
  if (withBody) h['Content-Type'] = 'application/json'
  return h
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, init)
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { error?: string } | null
    throw new Error(body?.error ?? `Error ${res.status} en ${path}`)
  }
  return (await res.json()) as T
}

export const httpApi: CentralApi = {
  getMe: async () => {
    const me = await request<{ user: AdminUser }>('/me', { headers: headers() })
    return me.user
  },
  listSettings: () => request<PlatformSetting[]>('/admin/settings', { headers: headers() }),
  updateSetting: (key, value) =>
    request<{ key: string; value: string }>(`/admin/settings/${key}`, {
      method: 'PATCH',
      headers: headers(true),
      body: JSON.stringify({ value }),
    }),
  listReports: () => request<Report[]>('/admin/reports', { headers: headers() }),
  updateReport: (id, status: ReportStatus, blockTarget = false) =>
    request<Report>(`/admin/reports/${id}`, {
      method: 'PATCH',
      headers: headers(true),
      body: JSON.stringify({ status, blockTarget }),
    }),
  listSettlements: (status) =>
    request<Settlement[]>(`/admin/settlements${status ? `?status=${status}` : ''}`, { headers: headers() }),
  markSettlementPaid: (id) =>
    request<Settlement>(`/admin/settlements/${id}/pay`, { method: 'POST', headers: headers(true) }),
  listTickets: () => request<SupportTicket[]>('/admin/support-tickets', { headers: headers() }),
  accreditTicket: (id) =>
    request<SupportTicket>(`/admin/support-tickets/${id}/accredit`, { method: 'POST', headers: headers(true) }),
  listGestoriaRequests: () => request<GestoriaRequest[]>('/admin/gestoria', { headers: headers() }),
  quoteGestoria: (id, quoteArs) =>
    request<GestoriaRequest>(`/admin/gestoria/${id}/quote`, {
      method: 'POST',
      headers: headers(true),
      body: JSON.stringify({ quoteArs }),
    }),
  listNotificationLogs: () => request<NotificationLog[]>('/admin/notification-logs', { headers: headers() }),
}
