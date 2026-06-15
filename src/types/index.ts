export type UserRole = 'admin' | 'cs' | 'ops'

export type TicketStatus =
  | 'pending'
  | 'processing'
  | 'waiting_user'
  | 'transferred_tech'
  | 'transferred_hw'
  | 'waiting_callback'
  | 'resolved'
  | 'closed'

export type TicketPriority = 'P0' | 'P1' | 'P2' | 'P3'
export type TicketSource = 'iOS App' | 'Android App' | '小程序'
export type ProblemType = '设备离线' | '投食异常' | '摄像头故障' | '定位不准' | '电量异常' | '绑定失败' | '其他'

export type InternalAlertStatus = 'none' | 'sent' | 'failed' | 'pending'
/** @deprecated 使用 InternalAlertStatus */
export type FeishuAlertStatus = InternalAlertStatus
export type AppPushStatus = 'not_pushed' | 'success' | 'failed'

export interface User {
  id: string
  phone: string
  registeredAt: string
  lastActiveAt: string
}

export interface Pet {
  name: string
  type: string
  breed: string
  age: string
}

export interface TimelineEntry {
  id: string
  type: 'status' | 'reply' | 'note' | 'transfer' | 'close'
  content: string
  operator: string
  createdAt: string
}

export interface SLAInfo {
  firstResponseAt: string | null
  firstResponseDeadline: string
  resolveDeadline: string
  isFirstResponseOverdue: boolean
  isResolveOverdue: boolean
  processingDuration: string
}

export interface InternalAlertInfo {
  status: InternalAlertStatus
  sentAt: string | null
  channel: string
  reason: string
}
/** @deprecated 使用 InternalAlertInfo */
export type FeishuAlertInfo = InternalAlertInfo

export interface AppPushInfo {
  status: AppPushStatus
  pushedAt: string | null
  lastContent: string | null
}

export interface Ticket {
  id: string
  ticketNo: string
  userId: string
  userPhone: string
  problemType: ProblemType
  description: string
  images: string[]
  source: TicketSource
  submittedAt: string
  deviceSn: string | null
  deviceType: string | null
  priority: TicketPriority
  status: TicketStatus
  assignee: string
  category: string
  internalNotes: string[]
  customerReply: string | null
  user: User
  pet: Pet
  deviceSummary: {
    sn: string
    type: string
    online: boolean
    lastHeartbeat: string
    firmware: string
    batch: string
    bindStatus: string
  } | null
  timeline: TimelineEntry[]
  sla: SLAInfo
  feishuAlert: InternalAlertInfo
  appPush: AppPushInfo
}

export type DeviceType = 'feeder' | 'collar'
export type OnlineStatus = 'online' | 'offline'

export interface BindingRecord {
  id: string
  action: 'bind' | 'unbind' | 'rebind'
  userPhone: string
  petName: string
  operator: string
  createdAt: string
}

export interface DeviceOperationLog {
  id: string
  action: string
  operator: string
  createdAt: string
  detail: string
}

export interface FeederExtra {
  tuyaDevId: string
  hopperStatus: '正常' | '缺粮' | '卡粮'
  cameraStatus: '正常' | '离线' | '异常'
  feedingStatus: '空闲' | '投食中' | '故障'
  powerStatus: '插电' | '电池' | '低电量'
}

export interface CollarExtra {
  imei: string
  ctwDeviceId: string
  battery: number
  lastLocationAt: string
  lastReportAt: string
  wearStatus: '佩戴中' | '未佩戴' | '未知'
  locationStatus: '定位正常' | '定位失败' | 'GPS弱'
}

export interface Device {
  id: string
  sn: string
  type: DeviceType
  deviceTypeLabel: string
  sku: string
  batch: string
  firmware: string
  online: OnlineStatus
  lastHeartbeat: string
  bindUserPhone: string | null
  bindUserId: string | null
  bindPetName: string | null
  bindStatus: '已绑定' | '未绑定'
  relatedTicketCount: number
  relatedTicketIds: string[]
  bindingHistory: BindingRecord[]
  operationLogs: DeviceOperationLog[]
  feederExtra?: FeederExtra
  collarExtra?: CollarExtra
}

export interface FaultCategory {
  id: string
  level1: string
  level2: string
  showInApp: boolean
  defaultPriority: TicketPriority
  enabled: boolean
  sort: number
}

export interface OperationLog {
  id: string
  operator: string
  operatedAt: string
  ip: string
  module: string
  target: string
  before: string
  after: string
  remark: string
}

export interface BackendAccount {
  id: string
  username: string
  name: string
  contact: string
  role: UserRole
  enabled: boolean
  lastLoginAt: string | null
  lastLoginIp: string | null
}

export interface DashboardStats {
  todayNewTickets: number
  pendingTickets: number
  highPriorityTickets: number
  onlineDevices: number
  offlineDevices: number
  todayDeviceAlerts: number
}

export interface DeviceAlert {
  id: string
  sn: string
  deviceType: string
  alertType: string
  occurredAt: string
  userPhone: string
}

export interface AuthUser {
  username: string
  name: string
  role: UserRole
  roleLabel: string
}

export const TICKET_STATUS_LABELS: Record<TicketStatus, string> = {
  pending: '待处理',
  processing: '处理中',
  waiting_user: '待用户补充',
  transferred_tech: '已转技术',
  transferred_hw: '已转硬件',
  waiting_callback: '待回访',
  resolved: '已解决',
  closed: '已关闭',
}

export const TICKET_PRIORITY_LABELS: Record<TicketPriority, string> = {
  P0: 'P0 紧急',
  P1: 'P1 高',
  P2: 'P2 中',
  P3: 'P3 低',
}

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: '管理员',
  cs: '客服',
  ops: '运营',
}

export const INTERNAL_ALERT_LABELS: Record<InternalAlertStatus, string> = {
  none: '无需告警',
  sent: '已发送',
  failed: '发送失败',
  pending: '待发送',
}
/** @deprecated 使用 INTERNAL_ALERT_LABELS */
export const FEISHU_ALERT_LABELS = INTERNAL_ALERT_LABELS

export const APP_PUSH_LABELS: Record<AppPushStatus, string> = {
  not_pushed: '未推送',
  success: '推送成功',
  failed: '推送失败',
}
