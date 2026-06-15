import type { Ticket, DashboardStats, DeviceAlert } from '@/types'

export const dashboardStats: DashboardStats = {
  todayNewTickets: 18,
  pendingTickets: 42,
  highPriorityTickets: 7,
  onlineDevices: 1284,
  offlineDevices: 156,
  todayDeviceAlerts: 23,
}

export const highPriorityTickets: Pick<Ticket, 'id' | 'ticketNo' | 'userPhone' | 'problemType' | 'priority' | 'status' | 'submittedAt' | 'assignee'>[] = [
  {
    id: 't1',
    ticketNo: 'TK202506150001',
    userPhone: '138****8821',
    problemType: '投食异常',
    priority: 'P0',
    status: 'processing',
    submittedAt: '2025-06-15T08:12:00',
    assignee: '李客服',
  },
  {
    id: 't2',
    ticketNo: 'TK202506150002',
    userPhone: '159****3345',
    problemType: '设备离线',
    priority: 'P0',
    status: 'pending',
    submittedAt: '2025-06-15T07:45:00',
    assignee: '未分配',
  },
  {
    id: 't3',
    ticketNo: 'TK202506140089',
    userPhone: '186****7712',
    problemType: '定位不准',
    priority: 'P1',
    status: 'transferred_tech',
    submittedAt: '2025-06-14T22:30:00',
    assignee: '技术组',
  },
  {
    id: 't4',
    ticketNo: 'TK202506140076',
    userPhone: '137****0098',
    problemType: '摄像头故障',
    priority: 'P1',
    status: 'waiting_user',
    submittedAt: '2025-06-14T19:15:00',
    assignee: '李客服',
  },
]

export const recentDeviceAlerts: DeviceAlert[] = [
  {
    id: 'a1',
    sn: 'PF-2024-A00128',
    deviceType: '智能喂食器',
    alertType: '离线超过 24 小时',
    occurredAt: '2025-06-15T06:30:00',
    userPhone: '138****8821',
  },
  {
    id: 'a2',
    sn: 'CL-2024-B00056',
    deviceType: '宠物项圈',
    alertType: '电量低于 10%',
    occurredAt: '2025-06-15T05:12:00',
    userPhone: '159****3345',
  },
  {
    id: 'a3',
    sn: 'PF-2024-A00089',
    deviceType: '智能喂食器',
    alertType: '投食失败',
    occurredAt: '2025-06-14T23:48:00',
    userPhone: '186****7712',
  },
  {
    id: 'a4',
    sn: 'CL-2024-B00102',
    deviceType: '宠物项圈',
    alertType: 'GPS 定位失败',
    occurredAt: '2025-06-14T21:20:00',
    userPhone: '137****0098',
  },
]
