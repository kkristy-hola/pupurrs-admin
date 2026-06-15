import type { InternalAlertInfo, TicketPriority } from '@/types'

export function createInternalAlert(priority: TicketPriority, overrides?: Partial<InternalAlertInfo>): InternalAlertInfo {
  if (priority === 'P0') {
    return {
      status: 'sent',
      sentAt: '2025-06-15T08:13:00',
      channel: '飞书群',
      reason: 'P0 大面积设备异常',
      ...overrides,
    }
  }
  if (priority === 'P1') {
    return {
      status: 'sent',
      sentAt: '2025-06-14T22:31:00',
      channel: '飞书群',
      reason: 'P1 单设备严重不可用',
      ...overrides,
    }
  }
  return {
    status: 'none',
    sentAt: null,
    channel: '飞书群',
    reason: '',
    ...overrides,
  }
}

/** @deprecated 使用 createInternalAlert */
export const createFeishuAlert = createInternalAlert
