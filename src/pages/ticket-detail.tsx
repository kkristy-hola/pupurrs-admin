import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Clock,
  AlertCircle,
  MessageSquare,
  StickyNote,
  ArrowRightLeft,
  Image as ImageIcon,
  Bell,
  Smartphone,
} from 'lucide-react'
import { getTicketById } from '@/mock/tickets'
import { getDeviceBySn } from '@/mock/devices'
import { faultCategoriesData, getEnabledCategoryOptions } from '@/mock/faultCategories'
import { PageHeader, SectionCard } from '@/components/shared/page-utils'
import { PriorityBadge, TicketStatusBadge, InternalAlertBadge } from '@/components/shared/status-badges'
import { PermissionButton } from '@/components/shared/permission-button'
import { TicketDeviceSummary } from '@/components/ticket/ticket-device-summary'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useAuth } from '@/context/auth-context'
import { useMockStore } from '@/context/mock-store-context'
import { getRolePermissions } from '@/mock/auth'
import { formatDateTime } from '@/lib/utils'
import {
  TICKET_STATUS_LABELS,
  APP_PUSH_LABELS,
  type TicketStatus,
  type TicketPriority,
  type TimelineEntry,
  type InternalAlertInfo,
  type AppPushInfo,
} from '@/types'

function nowIso() {
  return new Date().toISOString().slice(0, 19)
}

export default function TicketDetailPage() {
  const { id } = useParams()
  const baseTicket = getTicketById(id ?? '')
  const { user } = useAuth()
  const { appendOperationLog } = useMockStore()
  const perms = getRolePermissions(user?.role ?? 'ops')
  const categories = useMemo(() => getEnabledCategoryOptions(faultCategoriesData), [])
  const [lastSavedStatus, setLastSavedStatus] = useState<TicketStatus>(baseTicket?.status ?? 'pending')

  const [status, setStatus] = useState(baseTicket?.status ?? 'pending')
  const [priority, setPriority] = useState(baseTicket?.priority ?? 'P2')
  const [category, setCategory] = useState(baseTicket?.category ?? '')
  const [timeline, setTimeline] = useState<TimelineEntry[]>(baseTicket?.timeline ?? [])
  const [internalNotes, setInternalNotes] = useState<string[]>(baseTicket?.internalNotes ?? [])
  const [feishuAlert, setFeishuAlert] = useState<InternalAlertInfo>(baseTicket?.feishuAlert ?? { status: 'none', sentAt: null, channel: '飞书群', reason: '' })
  const [appPush, setAppPush] = useState<AppPushInfo>(baseTicket?.appPush ?? { status: 'not_pushed', pushedAt: null, lastContent: null })
  const [reply, setReply] = useState('')
  const [note, setNote] = useState('')
  const [pushToApp, setPushToApp] = useState(true)
  const [confirmAction, setConfirmAction] = useState<'tech' | 'hw' | 'close' | null>(null)
  const [toast, setToast] = useState('')

  if (!baseTicket || !user) {
    return (
      <div className="py-20 text-center">
        <p className="text-muted-foreground">工单不存在</p>
        <Button variant="link" asChild className="mt-4">
          <Link to="/tickets">返回列表</Link>
        </Button>
      </div>
    )
  }

  const showToast = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(''), 2500)
  }

  const appendTimeline = (entry: Omit<TimelineEntry, 'id'>) => {
    setTimeline((prev) => [...prev, { ...entry, id: `tl-${Date.now()}-${Math.random().toString(36).slice(2, 5)}` }])
  }

  const handleSaveChanges = () => {
    if (!perms.canProcessTicket) return
    const prevLabel = TICKET_STATUS_LABELS[lastSavedStatus]
    const newLabel = TICKET_STATUS_LABELS[status]
    if (status !== lastSavedStatus) {
      appendTimeline({
        type: 'status',
        content: `状态从「${prevLabel}」改为「${newLabel}」`,
        operator: user.name,
        createdAt: nowIso(),
      })
      appendOperationLog({
        operator: user.name,
        module: '工单管理',
        target: baseTicket.ticketNo,
        before: `状态: ${prevLabel}`,
        after: `状态: ${newLabel}`,
        remark: priority !== baseTicket.priority ? `优先级: ${priority}` : '',
      })
      showToast('工单状态已更新')
      setLastSavedStatus(status)
    } else {
      showToast('工单信息已保存')
    }
  }

  const handleSendReply = () => {
    if (!perms.canProcessTicket || !reply.trim()) return
    const content = reply.trim()
    appendTimeline({
      type: 'reply',
      content: `客服回复用户：${content}`,
      operator: user.name,
      createdAt: nowIso(),
    })
    appendOperationLog({
      operator: user.name,
      module: '工单管理',
      target: baseTicket.ticketNo,
      before: '—',
      after: `客服回复: ${content.slice(0, 30)}${content.length > 30 ? '...' : ''}`,
    })

    if (pushToApp) {
      const pushSuccess = Math.random() > 0.15
      const pushState: AppPushInfo = {
        status: pushSuccess ? 'success' : 'failed',
        pushedAt: nowIso(),
        lastContent: content,
      }
      setAppPush(pushState)
      appendTimeline({
        type: 'reply',
        content: pushSuccess ? 'App 推送成功，用户将收到通知' : 'App 推送失败，请稍后重试',
        operator: '系统',
        createdAt: nowIso(),
      })
      showToast(pushSuccess ? '回复已发送，App 推送成功' : '回复已保存，App 推送失败')
    } else {
      setAppPush({ status: 'not_pushed', pushedAt: null, lastContent: content })
      showToast('回复已发送（未推送 App）')
    }
    setReply('')
  }

  const handleSaveNote = () => {
    if (!perms.canProcessTicket || !note.trim()) return
    const content = note.trim()
    setInternalNotes((prev) => [...prev, content])
    appendTimeline({
      type: 'note',
      content: `添加内部备注：${content}`,
      operator: user.name,
      createdAt: nowIso(),
    })
    appendOperationLog({
      operator: user.name,
      module: '工单管理',
      target: baseTicket.ticketNo,
      before: '—',
      after: `内部备注: ${content.slice(0, 30)}${content.length > 30 ? '...' : ''}`,
    })
    setNote('')
    showToast('内部备注已保存')
  }

  const handleTransfer = (type: 'tech' | 'hw') => {
    if (!perms.canTransferTicket) return
    const newStatus: TicketStatus = type === 'tech' ? 'transferred_tech' : 'transferred_hw'
    const label = type === 'tech' ? '已转技术' : '已转硬件'
    setStatus(newStatus)
    appendTimeline({
      type: 'transfer',
      content: `转交${type === 'tech' ? '技术组' : '硬件组'}处理`,
      operator: user.name,
      createdAt: nowIso(),
    })
    appendOperationLog({
      operator: user.name,
      module: '工单管理',
      target: baseTicket.ticketNo,
      before: `状态: ${TICKET_STATUS_LABELS[status]}`,
      after: `状态: ${label}`,
      remark: type === 'tech' ? '转交技术排查' : '转交硬件排查',
    })
    setConfirmAction(null)
    showToast(`已转交${type === 'tech' ? '技术组' : '硬件组'}`)
  }

  const handleClose = () => {
    if (!perms.canCloseTicket) return
    setStatus('closed')
    appendTimeline({
      type: 'close',
      content: '工单已关闭',
      operator: user.name,
      createdAt: nowIso(),
    })
    appendOperationLog({
      operator: user.name,
      module: '工单管理',
      target: baseTicket.ticketNo,
      before: `状态: ${TICKET_STATUS_LABELS[status]}`,
      after: '状态: 已关闭',
      remark: '客服关闭工单',
    })
    setConfirmAction(null)
    showToast('工单已关闭')
  }

  const handleResendInternalAlert = () => {
    setFeishuAlert((prev) => ({ ...prev, status: 'sent', sentAt: nowIso() }))
    showToast('内部告警已重新发送（Mock）')
  }

  const handleRetryPush = () => {
    if (!appPush.lastContent) return
    setAppPush({ ...appPush, status: 'success', pushedAt: nowIso() })
    showToast('App 推送成功（Mock）')
  }

  const timelineIcon = (type: string) => {
    switch (type) {
      case 'reply': return <MessageSquare className="h-4 w-4 text-blue-500" />
      case 'note': return <StickyNote className="h-4 w-4 text-amber-500" />
      case 'transfer': return <ArrowRightLeft className="h-4 w-4 text-purple-500" />
      case 'close': return <Clock className="h-4 w-4 text-slate-500" />
      default: return <Clock className="h-4 w-4 text-muted-foreground" />
    }
  }

  const isHighPriority = priority === 'P0' || priority === 'P1'

  return (
    <div>
      <div className="mb-4">
        <Button variant="ghost" size="sm" asChild>
          <Link to="/tickets"><ArrowLeft className="mr-1 h-4 w-4" />返回列表</Link>
        </Button>
      </div>

      {priority === 'P0' && (
        <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          <strong>P0 高危工单</strong> — 已触发内部告警
        </div>
      )}
      {priority === 'P1' && (
        <div className="mb-4 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <strong>P1 严重问题</strong> — 建议优先处理
        </div>
      )}

      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageHeader
          title={baseTicket.ticketNo}
          description={`${baseTicket.problemType} · 创建于 ${formatDateTime(baseTicket.submittedAt)}`}
        />
        <div className="flex items-center gap-2">
          <PriorityBadge priority={priority} />
          <TicketStatusBadge status={status} />
          {isHighPriority && <InternalAlertBadge status={feishuAlert.status} />}
        </div>
      </div>

      {toast && (
        <div className="mb-4 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm text-emerald-800">
          {toast}
        </div>
      )}

      {perms.canViewOnly && (
        <div className="mb-4 rounded-md border border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-800">
          当前为运营只读角色，不可执行工单处理操作。
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <SectionCard title="用户提交内容">
            <p className="text-sm leading-relaxed">{baseTicket.description}</p>
            {baseTicket.images.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-3">
                {baseTicket.images.map((img, i) => (
                  <div key={i} className="relative h-28 w-36 overflow-hidden rounded-md border">
                    <img src={img} alt={`附件 ${i + 1}`} className="h-full w-full object-cover" />
                    <div className="absolute bottom-1 right-1 rounded bg-black/50 px-1.5 py-0.5 text-[10px] text-white">
                      <ImageIcon className="inline h-3 w-3" /> 附件
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className="mt-4 flex gap-6 text-xs text-muted-foreground">
              <span>提交时间：{formatDateTime(baseTicket.submittedAt)}</span>
              <span>来源：{baseTicket.source}</span>
            </div>
          </SectionCard>

          <SectionCard title="用户信息">
            <div className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
              {[
                { label: '手机号', value: baseTicket.user.phone },
                { label: '用户 ID', value: baseTicket.user.id },
                { label: '注册时间', value: formatDateTime(baseTicket.user.registeredAt) },
                { label: '最近活跃', value: formatDateTime(baseTicket.user.lastActiveAt) },
              ].map((item) => (
                <div key={item.label}>
                  <dt className="text-xs text-muted-foreground">{item.label}</dt>
                  <dd className="mt-1 text-sm font-medium">{item.value}</dd>
                </div>
              ))}
            </div>
          </SectionCard>

          <SectionCard title="宠物信息">
            <div className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
              {[
                { label: '宠物名称', value: baseTicket.pet.name },
                { label: '类型', value: baseTicket.pet.type },
                { label: '品种', value: baseTicket.pet.breed },
                { label: '年龄', value: baseTicket.pet.age },
              ].map((item) => (
                <div key={item.label}>
                  <dt className="text-xs text-muted-foreground">{item.label}</dt>
                  <dd className="mt-1 text-sm font-medium">{item.value}</dd>
                </div>
              ))}
            </div>
          </SectionCard>

          {baseTicket.deviceSn && (
            <SectionCard
              title="设备状态摘要"
              action={
                getDeviceBySn(baseTicket.deviceSn) && (
                  <Button variant="outline" size="sm" asChild>
                    <Link to={`/devices/${getDeviceBySn(baseTicket.deviceSn)!.id}`}>查看设备详情</Link>
                  </Button>
                )
              }
            >
              <TicketDeviceSummary
                deviceSn={baseTicket.deviceSn}
                bindUserPhone={baseTicket.user.phone}
                bindPetName={baseTicket.pet.name}
              />
            </SectionCard>
          )}

          {internalNotes.length > 0 && (
            <SectionCard title="历史内部备注">
              <ul className="space-y-2">
                {internalNotes.map((n, i) => (
                  <li key={i} className="rounded-md bg-muted px-3 py-2 text-sm">{n}</li>
                ))}
              </ul>
            </SectionCard>
          )}

          <SectionCard title="处理记录时间线">
            <div className="space-y-4">
              {timeline.map((entry, idx) => (
                <div key={entry.id} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted">
                      {timelineIcon(entry.type)}
                    </div>
                    {idx < timeline.length - 1 && <div className="mt-1 w-px flex-1 bg-border" />}
                  </div>
                  <div className="flex-1 pb-4">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">{entry.operator}</span>
                      <span className="text-xs text-muted-foreground">{formatDateTime(entry.createdAt)}</span>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">{entry.content}</p>
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>
        </div>

        <div className="space-y-6">
          <SectionCard title="SLA 信息">
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">首次响应</span>
                <span>{baseTicket.sla.firstResponseAt ? formatDateTime(baseTicket.sla.firstResponseAt) : '未响应'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">响应截止</span>
                <span>{formatDateTime(baseTicket.sla.firstResponseDeadline)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">处理时长</span>
                <span>{baseTicket.sla.processingDuration}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">解决截止</span>
                <span>{formatDateTime(baseTicket.sla.resolveDeadline)}</span>
              </div>
              <Separator />
              <div className="flex flex-wrap gap-2">
                {baseTicket.sla.isFirstResponseOverdue && (
                  <Badge variant="danger"><AlertCircle className="mr-1 h-3 w-3" />首次响应超时</Badge>
                )}
                {baseTicket.sla.isResolveOverdue && (
                  <Badge variant="danger"><AlertCircle className="mr-1 h-3 w-3" />处理超时</Badge>
                )}
                {!baseTicket.sla.isFirstResponseOverdue && !baseTicket.sla.isResolveOverdue && (
                  <Badge variant="success">SLA 正常</Badge>
                )}
              </div>
            </div>
          </SectionCard>

          <SectionCard title="通知与告警">
            <p className="mb-4 text-xs text-muted-foreground">
              当前 Mock 告警渠道为飞书群，后续可替换为企业微信、短信、邮件等。
            </p>
            <div className="space-y-4">
              <div className="flex items-start gap-2">
                <Bell className="mt-0.5 h-4 w-4 text-muted-foreground" />
                <div className="flex-1 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">内部告警</span>
                    <InternalAlertBadge status={feishuAlert.status} />
                  </div>
                  {feishuAlert.reason && (
                    <p className="text-muted-foreground">告警原因：{feishuAlert.reason}</p>
                  )}
                  <p className="text-muted-foreground">告警渠道：{feishuAlert.channel}</p>
                  {feishuAlert.sentAt && (
                    <p className="text-muted-foreground">告警时间：{formatDateTime(feishuAlert.sentAt)}</p>
                  )}
                  {isHighPriority && (
                    <PermissionButton
                      allowed={perms.canProcessTicket}
                      variant="outline"
                      size="sm"
                      onClick={handleResendInternalAlert}
                    >
                      重新发送内部告警
                    </PermissionButton>
                  )}
                </div>
              </div>
              <Separator />
              <div className="flex items-start gap-2">
                <Smartphone className="mt-0.5 h-4 w-4 text-muted-foreground" />
                <div className="flex-1 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">App 推送</span>
                    <Badge variant={appPush.status === 'success' ? 'success' : appPush.status === 'failed' ? 'danger' : 'secondary'}>
                      {APP_PUSH_LABELS[appPush.status]}
                    </Badge>
                  </div>
                  {appPush.pushedAt && (
                    <p className="text-muted-foreground">推送时间：{formatDateTime(appPush.pushedAt)}</p>
                  )}
                  {appPush.status === 'failed' && (
                    <PermissionButton
                      allowed={perms.canProcessTicket}
                      variant="outline"
                      size="sm"
                      onClick={handleRetryPush}
                    >
                      重新推送
                    </PermissionButton>
                  )}
                </div>
              </div>
            </div>
          </SectionCard>

          <SectionCard title="工单处理">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>状态流转</Label>
                <Select value={status} onValueChange={(v) => setStatus(v as TicketStatus)} disabled={!perms.canProcessTicket}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {(Object.entries(TICKET_STATUS_LABELS) as [TicketStatus, string][]).map(([k, v]) => (
                      <SelectItem key={k} value={k}>{v}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>优先级</Label>
                <Select value={priority} onValueChange={(v) => setPriority(v as TicketPriority)} disabled={!perms.canProcessTicket}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {(['P0', 'P1', 'P2', 'P3'] as TicketPriority[]).map((p) => (
                      <SelectItem key={p} value={p}>{p}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>问题分类</Label>
                <Select value={category} onValueChange={setCategory} disabled={!perms.canProcessTicket}>
                  <SelectTrigger><SelectValue placeholder="选择分类" /></SelectTrigger>
                  <SelectContent>
                    {categories.map((c) => (
                      <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>客服回复</Label>
                <Textarea
                  placeholder="输入回复内容，将展示给用户"
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  rows={3}
                  disabled={!perms.canProcessTicket}
                />
                <label className="flex items-center gap-2 text-xs text-muted-foreground">
                  <input
                    type="checkbox"
                    checked={pushToApp}
                    onChange={(e) => setPushToApp(e.target.checked)}
                    disabled={!perms.canProcessTicket}
                  />
                  回复后同步推送至 App
                </label>
                <PermissionButton
                  allowed={perms.canProcessTicket}
                  size="sm"
                  className="w-full"
                  onClick={handleSendReply}
                  disabled={!reply.trim()}
                >
                  发送回复
                </PermissionButton>
              </div>
              <div className="space-y-2">
                <Label>内部备注</Label>
                <Textarea
                  placeholder="仅内部可见"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={2}
                  disabled={!perms.canProcessTicket}
                />
                <PermissionButton
                  allowed={perms.canProcessTicket}
                  size="sm"
                  variant="secondary"
                  className="w-full"
                  onClick={handleSaveNote}
                  disabled={!note.trim()}
                >
                  保存备注
                </PermissionButton>
              </div>
              <Separator />
              <div className="grid grid-cols-1 gap-2">
                <PermissionButton allowed={perms.canTransferTicket} variant="outline" onClick={() => setConfirmAction('tech')}>
                  转技术
                </PermissionButton>
                <PermissionButton allowed={perms.canTransferTicket} variant="outline" onClick={() => setConfirmAction('hw')}>
                  转硬件
                </PermissionButton>
                <PermissionButton allowed={perms.canCloseTicket} variant="destructive" onClick={() => setConfirmAction('close')}>
                  关闭工单
                </PermissionButton>
                <PermissionButton allowed={perms.canProcessTicket} className="mt-2" onClick={handleSaveChanges}>
                  保存更改
                </PermissionButton>
              </div>
            </div>
          </SectionCard>
        </div>
      </div>

      <Dialog open={!!confirmAction} onOpenChange={() => setConfirmAction(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {confirmAction === 'tech' && '确认转交技术组？'}
              {confirmAction === 'hw' && '确认转交硬件组？'}
              {confirmAction === 'close' && '确认关闭工单？'}
            </DialogTitle>
            <DialogDescription>此操作为原型 Mock，将更新状态并写入处理记录。</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmAction(null)}>取消</Button>
            <Button onClick={() => {
              if (confirmAction === 'tech' || confirmAction === 'hw') handleTransfer(confirmAction)
              else if (confirmAction === 'close') handleClose()
            }}>确认</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
