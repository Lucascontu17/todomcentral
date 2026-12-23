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
}
