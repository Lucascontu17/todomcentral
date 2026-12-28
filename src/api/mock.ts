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
  WalletLot,
  WalletLotsPage,
  PayoutRequest,
  TreasuryStats,
} from './types'

let mockSettings: PlatformSetting[] = [
  { id: 's1', key: 'unit_day_price_ars', value: '5000', description: 'Precio por día de slot unitario' },
  { id: 's2', key: 'early_close_refund_pct', value: '10', description: '% reembolsado al cerrar anticipado' },
  { id: 's3', key: 'settlement_grace_days', value: '7', description: 'Días de gracia para liquidación' },
  { id: 's4', key: 'bus_commission_fixed_ars', value: '500', description: 'Comisión fija por reserva de micro' },
  { id: 's5', key: 'bus_turnaround_minutes', value: '30', description: 'Minutos mínimos de colchón entre reservas de micro' },
]

let mockReports: Report[] = [
  { id: 'r1', reporterUserId: 'u1', targetType: 'user', targetId: 'u2', reason: 'Estafa en una venta', status: 'open', createdAt: new Date().toISOString() },
  { id: 'r2', reporterUserId: 'u3', targetType: 'vehicle', targetId: 'v5', reason: 'Datos falsos en la publicación', status: 'open', createdAt: new Date().toISOString() },
]

let mockSettlements: Settlement[] = [
  { id: 'st1', ownerUserId: 'u4', period: '2026-11', totalCommissionArs: '2500', bookingCount: 5, status: 'overdue', dueDate: '2026-12-07', paidAt: null },
  { id: 'st2', ownerUserId: 'u5', period: '2026-12', totalCommissionArs: '1500', bookingCount: 3, status: 'pending', dueDate: '2027-01-07', paidAt: null },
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

let mockWalletLots: WalletLot[] = [
  { id: 'lot1', partnerId: 'partner-1', beneficiaryType: 'partner', mpPaymentId: 'mp_1', sourceType: 'auction_slot', grossArs: '50000', mpFeeArs: '901.45', netArs: '49098.55', partnerShareArs: '22094.35', paidAt: '2026-11-20T12:00:00Z', releaseAt: '2026-12-25T12:00:00Z', status: 'released' },
  { id: 'lot2', partnerId: 'partner-1', beneficiaryType: 'partner', mpPaymentId: 'mp_2', sourceType: 'agency_plan', grossArs: '112500', mpFeeArs: '2028.26', netArs: '110471.74', partnerShareArs: '49712.28', paidAt: '2026-12-01T12:00:00Z', releaseAt: '2027-01-05T12:00:00Z', status: 'pending' },
  { id: 'lot3', partnerId: 'partner-1', beneficiaryType: 'partner', mpPaymentId: 'mp_3', sourceType: 'bus_settlement', grossArs: '2500', mpFeeArs: '45.07', netArs: '2454.93', partnerShareArs: '1104.72', paidAt: '2026-12-03T12:00:00Z', releaseAt: '2027-01-07T12:00:00Z', status: 'pending' },
]

let mockPayoutRequests: PayoutRequest[] = [
  { id: 'pr1', partnerId: 'partner-1', amountArs: '500000', bankAliasOrCbu: 'socio.uno', notes: null, status: 'requested', receiptUrl: null, transferReference: null, rejectReason: null, paidAt: null, rejectedAt: null, createdAt: '2026-12-20T12:00:00Z' },
  { id: 'pr2', partnerId: 'partner-1', amountArs: '4500000', bankAliasOrCbu: 'socio.uno', notes: 'Retiro de diciembre', status: 'paid', receiptUrl: 'https://picsum.photos/seed/receipt/400/300', transferReference: 'REF-1', rejectReason: null, paidAt: '2026-12-10T12:00:00Z', rejectedAt: null, createdAt: '2026-12-05T12:00:00Z' },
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
  async getWalletSummary(): Promise<WalletSummary> {
    return {
      partner_id: 'partner-1',
      currency: 'ARS',
      available_balance: 3000000,
      releasing_tomorrow: 100000,
      projected_tomorrow_total: 3100000,
      pending_balance: 12450000,
      locked_for_payout: 500000,
      total_withdrawn: 4500000,
      next_releases: [
        { date: '2026-12-25', amount_ars: 100000 },
        { date: '2026-12-26', amount_ars: 400000 },
        { date: '2026-12-27', amount_ars: 250000 },
      ],
    }
  },
  async listWalletLots(status, page = 1, limit = 10): Promise<WalletLotsPage> {
    const filtered = status ? mockWalletLots.filter((l) => l.status === status) : mockWalletLots
    const start = (page - 1) * limit
    return { items: filtered.slice(start, start + limit), page, limit, total: filtered.length }
  },
  async createPayoutRequest(input): Promise<PayoutRequest> {
    const r: PayoutRequest = {
      id: `pr_${Date.now()}`,
      partnerId: 'partner-1',
      amountArs: String(input.amount_ars),
      bankAliasOrCbu: input.bank_alias_or_cbu ?? null,
      notes: input.notes ?? null,
      status: 'requested',
      receiptUrl: null,
      transferReference: null,
      rejectReason: null,
      paidAt: null,
      rejectedAt: null,
      createdAt: new Date().toISOString(),
    }
    mockPayoutRequests.unshift(r)
    return r
  },
  async listPayoutRequests(status): Promise<PayoutRequest[]> {
    return status ? mockPayoutRequests.filter((r) => r.status === status) : mockPayoutRequests
  },
  async payPayoutRequest(id, input): Promise<PayoutRequest> {
    const r = mockPayoutRequests.find((x) => x.id === id)
    if (!r) throw new Error('Solicitud no encontrada')
    r.status = 'paid'
    r.receiptUrl = input.receipt_url
    r.transferReference = input.transfer_reference ?? null
    r.paidAt = new Date().toISOString()
    return r
  },
  async rejectPayoutRequest(id, reason): Promise<PayoutRequest> {
    const r = mockPayoutRequests.find((x) => x.id === id)
    if (!r) throw new Error('Solicitud no encontrada')
    r.status = 'rejected'
    r.rejectReason = reason
    r.rejectedAt = new Date().toISOString()
    return r
  },
  async presignUpload(purpose, _contentType) {
    const key = `${purpose}/${Date.now()}`
    return { key, uploadUrl: `https://mock.r2.local/upload/${key}`, publicUrl: `https://mock.r2.local/public/${key}` }
  },
  async getTreasuryStats(): Promise<TreasuryStats> {
    return {
      currency: 'ARS',
      total_bookings: 47,
      total_gross_ars: 15000000,
      total_fees_ars: 270435,
      total_net_ars: 14729565,
      vault_total_ars: 1472956.5,
      vault_available_ars: 500000,
      vault_pending_ars: 972956.5,
      partners_available_ars: 6000000,
      partners_pending_ars: 12000000,
      total_withdrawn_ars: 4500000,
      total_locked_ars: 500000,
    }
  },
}
