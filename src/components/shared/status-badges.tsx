import { Badge } from '@/components/ui/badge'
import type { InternalAlertStatus, TicketPriority } from '@/types'
import { INTERNAL_ALERT_LABELS } from '@/types'
import { cn } from '@/lib/utils'

export function PriorityBadge({ priority, className }: { priority: TicketPriority; className?: string }) {
  const variant = priority === 'P0' ? 'danger' : priority === 'P1' ? 'warning' : 'secondary'
  return (
    <Badge variant={variant} className={cn(priority === 'P0' && 'animate-pulse font-bold', className)}>
      {priority}
    </Badge>
  )
}

export function TicketStatusBadge({ status }: { status: string }) {
  const labels: Record<string, string> = {
    pending: '待处理',
    processing: '处理中',
    waiting_user: '待用户补充',
    transferred_tech: '已转技术',
    transferred_hw: '已转硬件',
    waiting_callback: '待回访',
    resolved: '已解决',
    closed: '已关闭',
  }
  const colors: Record<string, 'default' | 'warning' | 'success' | 'secondary' | 'outline'> = {
    pending: 'warning',
    processing: 'default',
    waiting_user: 'secondary',
    transferred_tech: 'outline',
    transferred_hw: 'outline',
    waiting_callback: 'warning',
    resolved: 'success',
    closed: 'secondary',
  }
  return <Badge variant={colors[status] ?? 'secondary'}>{labels[status] ?? status}</Badge>
}

export function InternalAlertBadge({ status }: { status: InternalAlertStatus }) {
  const variant =
    status === 'sent' ? 'success' :
    status === 'failed' ? 'danger' :
    status === 'pending' ? 'warning' : 'secondary'
  return <Badge variant={variant}>{INTERNAL_ALERT_LABELS[status]}</Badge>
}

/** @deprecated 使用 InternalAlertBadge */
export const FeishuAlertBadge = InternalAlertBadge

export function OnlineBadge({ online }: { online: boolean | 'online' | 'offline' }) {
  const isOnline = online === true || online === 'online'
  return (
    <Badge variant={isOnline ? 'success' : 'secondary'}>
      {isOnline ? '在线' : '离线'}
    </Badge>
  )
}
