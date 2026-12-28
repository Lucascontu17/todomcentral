export interface AdminUser {
  id: string
  email: string
  fullName: string | null
  role: string
}

export interface PlatformSetting {
  id: string
  key: string
  value: string
  description: string | null
}

export type ReportStatus = 'open' | 'reviewed' | 'resolved' | 'dismissed'

export interface Report {
  id: string
  reporterUserId: string
  targetType: 'vehicle' | 'user' | 'agency' | 'bus'
  targetId: string
  reason: string
  status: ReportStatus
  createdAt: string
}

export interface Settlement {
  id: string
  ownerUserId: string
  period: string
  totalCommissionArs: string
  bookingCount: number
  status: 'pending' | 'paid' | 'overdue' | 'blocked'
  dueDate: string
  paidAt: string | null
}

export interface SupportTicket {
  id: string
  userId: string
  ticketType: string
  subject: string | null
  receiptUrl: string | null
  amountArs: string | null
  status: string
  createdAt: string
}

export interface GestoriaRequest {
  id: string
  vehicleId: string
  userId: string
  quoteArs: string | null
  status: string
  createdAt: string
}

export interface NotificationLog {
  id: string
  channel: string
  recipient: string
  template: string | null
  status: string
  createdAt: string
}

export interface WalletSummary {
  partner_id: string
  currency: string
  available_balance: number
  releasing_tomorrow: number
  projected_tomorrow_total: number
  pending_balance: number
  locked_for_payout: number
  total_withdrawn: number
  next_releases: { date: string; amount_ars: number }[]
}

export interface WalletLot {
  id: string
  partnerId: string | null
  beneficiaryType: 'partner' | 'vault'
  mpPaymentId: string | null
  sourceType: 'auction_slot' | 'agency_plan' | 'bus_settlement' | 'refund'
  grossArs: string
  mpFeeArs: string
  netArs: string
  partnerShareArs: string
  paidAt: string
  releaseAt: string
  status: 'pending' | 'released'
}

export interface WalletLotsPage {
  items: WalletLot[]
  page: number
  limit: number
  total: number
}

export interface PayoutRequest {
  id: string
  partnerId: string
  amountArs: string
  bankAliasOrCbu: string | null
  notes: string | null
  status: 'requested' | 'paid' | 'rejected'
  receiptUrl: string | null
  transferReference: string | null
  rejectReason: string | null
  paidAt: string | null
  rejectedAt: string | null
  createdAt: string
}

export interface PresignResult {
  key: string
  uploadUrl: string
  publicUrl: string | null
}

export interface TreasuryStats {
  currency: string
  total_bookings: number
  total_gross_ars: number
  total_fees_ars: number
  total_net_ars: number
  vault_total_ars: number
  vault_available_ars: number
  vault_pending_ars: number
  partners_available_ars: number
  partners_pending_ars: number
  total_withdrawn_ars: number
  total_locked_ars: number
}

export interface CentralApi {
  getMe(): Promise<AdminUser>
  listSettings(): Promise<PlatformSetting[]>
  updateSetting(key: string, value: string): Promise<{ key: string; value: string }>
  listReports(): Promise<Report[]>
  updateReport(id: string, status: ReportStatus, blockTarget?: boolean): Promise<Report>
  listSettlements(status?: string): Promise<Settlement[]>
  markSettlementPaid(id: string): Promise<Settlement>
  listTickets(): Promise<SupportTicket[]>
  accreditTicket(id: string): Promise<SupportTicket>
  listGestoriaRequests(): Promise<GestoriaRequest[]>
  quoteGestoria(id: string, quoteArs: string): Promise<GestoriaRequest>
  listNotificationLogs(): Promise<NotificationLog[]>
  getWalletSummary(): Promise<WalletSummary>
  listWalletLots(status?: string, page?: number, limit?: number): Promise<WalletLotsPage>
  createPayoutRequest(input: {
    amount_ars: number
    bank_alias_or_cbu?: string
    notes?: string
  }): Promise<PayoutRequest>
  listPayoutRequests(status?: string): Promise<PayoutRequest[]>
  payPayoutRequest(id: string, input: { receipt_url: string; transfer_reference?: string }): Promise<PayoutRequest>
  rejectPayoutRequest(id: string, reason: string): Promise<PayoutRequest>
  presignUpload(purpose: string, contentType: string): Promise<PresignResult>
  getTreasuryStats(): Promise<TreasuryStats>
}
