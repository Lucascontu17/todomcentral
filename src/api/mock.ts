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

let mockSettings: PlatformSetting[] = [
  { id: 's1', key: 'unit_day_price_ars', value: '5000', description: 'Precio por día de slot unitario' },
  { id: 's2', key: 'early_close_refund_pct', value: '10', description: '% reembolsado al cerrar anticipado' },
  { id: 's3', key: 'settlement_grace_days', value: '7', description: 'Días de gracia para liquidación' },
  { id: 's4', key: 'bus_commission_fixed_ars', value: '500', description: 'Comisión fija por reserva de micro' },
]

let mockReports: Report[] = [
  { id: 'r1', reporterUserId: 'u1', targetType: 'user', targetId: 'u2', reason: 'Estafa en una venta', status: 'open', createdAt: new Date().toISOString() },
  { id: 'r2', reporterUserId: 'u3', targetType: 'vehicle', targetId: 'v5', reason: 'Datos falsos en la publicación', status: 'open', createdAt: new Date().toISOString() },
]

let mockSettlements: Settlement[] = [
  { id: 'st1', ownerUserId: 'u4', period: '2026-11', totalCommissionArs: '2500', status: 'overdue', dueDate: '2026-12-07', paidAt: null },
  { id: 'st2', ownerUserId: 'u5', period: '2026-12', totalCommissionArs: '1500', status: 'pending', dueDate: '2027-01-07', paidAt: null },
]

let mockTickets: SupportTicket[] = [
  { id: 't1', userId: 'u6', ticketType: 'manual_payment', subject: 'Pago en efectivo', receiptUrl: 'https://picsum.photos/seed/receipt/400/300', amountArs: '5000', status: 'open', createdAt: new Date().toISOString() },
]

let mockGestoria: GestoriaRequest[] = [
  { id: 'g1', vehicleId: 'v5', userId: 'u7', quoteArs: null, status: 'requested', createdAt: new Date().toISOString() },
]

let mockLogs: NotificationLog[] = [
  { id: 'l1', channel: 'whatsapp', recipient: '5491100000000', template: 'gestoria_quoted', status: 'sent', createdAt: new Date().toISOString() },
  { id: 'l2', channel: 'email', recipient: 'user@test.com', template: 'auction_sold', status: 'sent', createdAt: new Date().toISOString() },
]

export const mockApi: CentralApi = {
  async getMe(): Promise<AdminUser> {
    return { id: 'admin-1', email: 'admin@todomovil.com', fullName: 'Admin Central', role: 'admin' }
  },
  async listSettings() {
    return mockSettings
  },
  async updateSetting(key, value) {
    const s = mockSettings.find((x) => x.key === key)
    if (!s) throw new Error('Configuración no encontrada')
    s.value = value
    return { key, value }
  },
  async listReports() {
    return mockReports
  },
  async updateReport(id, status: ReportStatus, _blockTarget = false) {
    const r = mockReports.find((x) => x.id === id)
    if (!r) throw new Error('Denuncia no encontrada')
    r.status = status
    return r
  },
  async listSettlements(status) {
    return status ? mockSettlements.filter((s) => s.status === status) : mockSettlements
  },
  async markSettlementPaid(id) {
    const s = mockSettlements.find((x) => x.id === id)
    if (!s) throw new Error('Liquidación no encontrada')
    s.status = 'paid'
    s.paidAt = new Date().toISOString()
    return s
  },
  async listTickets() {
    return mockTickets
  },
  async accreditTicket(id) {
    const t = mockTickets.find((x) => x.id === id)
    if (!t) throw new Error('Ticket no encontrado')
    t.status = 'resolved'
    return t
  },
  async listGestoriaRequests() {
    return mockGestoria
  },
  async quoteGestoria(id, quoteArs) {
    const g = mockGestoria.find((x) => x.id === id)
    if (!g) throw new Error('Solicitud no encontrada')
    g.quoteArs = quoteArs
    g.status = 'quoted'
    return g
  },
  async listNotificationLogs() {
    return mockLogs
  },
}
