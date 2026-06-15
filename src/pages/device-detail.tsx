import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { getDeviceById } from '@/mock/devices'
import { getTicketById } from '@/mock/tickets'
import { PageHeader, SectionCard, InfoGrid } from '@/components/shared/page-utils'
import { OnlineBadge, PriorityBadge } from '@/components/shared/status-badges'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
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
import { PermissionButton } from '@/components/shared/permission-button'
import { formatDateTime } from '@/lib/utils'

const bindingActionLabels: Record<string, string> = {
  bind: '绑定',
  unbind: '解绑',
  rebind: '换绑',
}

export default function DeviceDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const { appendOperationLog } = useMockStore()
  const perms = getRolePermissions(user?.role ?? 'ops')
  const device = getDeviceById(id ?? '')
  const [confirmAction, setConfirmAction] = useState<'unbind' | 'rebind' | null>(null)
  const [toast, setToast] = useState('')

  if (!device) {
    return (
      <div className="py-20 text-center">
        <p className="text-muted-foreground">设备不存在</p>
        <Button variant="link" asChild className="mt-4">
          <Link to="/devices">返回列表</Link>
        </Button>
      </div>
    )
  }

  const relatedTickets = device.relatedTicketIds
    .map((tid) => getTicketById(tid))
    .filter(Boolean)

  const showToast = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(''), 2500)
  }

  const baseItems = [
    { label: '设备 SN', value: <span className="font-mono">{device.sn}</span> },
    { label: '设备类型', value: device.deviceTypeLabel },
    { label: 'SKU', value: device.sku },
    { label: '批次', value: device.batch },
    { label: '固件版本', value: device.firmware },
    { label: '在线状态', value: <OnlineBadge online={device.online} /> },
    { label: '最近心跳', value: formatDateTime(device.lastHeartbeat) },
    { label: '绑定状态', value: device.bindStatus },
  ]

  const feederItems = device.feederExtra
    ? [
        { label: 'Tuya devId', value: <span className="font-mono text-xs">{device.feederExtra.tuyaDevId}</span> },
        { label: '粮筒状态', value: <Badge variant={device.feederExtra.hopperStatus === '正常' ? 'success' : 'warning'}>{device.feederExtra.hopperStatus}</Badge> },
        { label: '摄像头状态', value: <Badge variant={device.feederExtra.cameraStatus === '正常' ? 'success' : 'warning'}>{device.feederExtra.cameraStatus}</Badge> },
        { label: '投食状态', value: device.feederExtra.feedingStatus },
        { label: '电源状态', value: device.feederExtra.powerStatus },
      ]
    : []

  const collarItems = device.collarExtra
    ? [
        { label: 'IMEI', value: <span className="font-mono text-xs">{device.collarExtra.imei}</span> },
        { label: 'CTWing 设备号', value: <span className="font-mono text-xs">{device.collarExtra.ctwDeviceId}</span> },
        { label: '电量', value: `${device.collarExtra.battery}%` },
        { label: '最近定位时间', value: formatDateTime(device.collarExtra.lastLocationAt) },
        { label: '最近上报时间', value: formatDateTime(device.collarExtra.lastReportAt) },
        { label: '佩戴状态', value: device.collarExtra.wearStatus },
        { label: '定位状态', value: <Badge variant={device.collarExtra.locationStatus === '定位正常' ? 'success' : 'warning'}>{device.collarExtra.locationStatus}</Badge> },
      ]
    : []

  return (
    <div>
      <div className="mb-4">
        <Button variant="ghost" size="sm" asChild>
          <Link to="/devices"><ArrowLeft className="mr-1 h-4 w-4" />返回列表</Link>
        </Button>
      </div>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageHeader title={device.sn} description={`${device.deviceTypeLabel} · ${device.sku}`} />
        <OnlineBadge online={device.online} />
      </div>

      {toast && (
        <div className="mb-4 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm text-emerald-800">
          {toast}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <SectionCard title="设备基础信息">
            <InfoGrid items={[...baseItems, ...feederItems, ...collarItems]} />
          </SectionCard>

          <SectionCard title="当前绑定关系">
            <InfoGrid
              items={[
                { label: '绑定用户', value: device.bindUserPhone ?? '—' },
                { label: '用户 ID', value: device.bindUserId ?? '—' },
                { label: '绑定宠物', value: device.bindPetName ?? '—' },
              ]}
            />
          </SectionCard>

          <SectionCard title="历史绑定 / 解绑 / 换绑记录">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>操作</TableHead>
                  <TableHead>用户</TableHead>
                  <TableHead>宠物</TableHead>
                  <TableHead>操作人</TableHead>
                  <TableHead>时间</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {device.bindingHistory.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell><Badge variant="outline">{bindingActionLabels[r.action]}</Badge></TableCell>
                    <TableCell>{r.userPhone}</TableCell>
                    <TableCell>{r.petName}</TableCell>
                    <TableCell>{r.operator}</TableCell>
                    <TableCell className="text-xs">{formatDateTime(r.createdAt)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </SectionCard>

          <SectionCard title="关联工单">
            {relatedTickets.length === 0 ? (
              <p className="text-sm text-muted-foreground">暂无关联工单</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>工单号</TableHead>
                    <TableHead>问题类型</TableHead>
                    <TableHead>优先级</TableHead>
                    <TableHead>创建时间</TableHead>
                    <TableHead>操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {relatedTickets.map((t) => t && (
                    <TableRow key={t.id}>
                      <TableCell className="font-mono text-xs">{t.ticketNo}</TableCell>
                      <TableCell>{t.problemType}</TableCell>
                      <TableCell><PriorityBadge priority={t.priority} /></TableCell>
                      <TableCell className="text-xs">{formatDateTime(t.submittedAt)}</TableCell>
                      <TableCell>
                        <Button variant="link" size="sm" className="h-auto p-0" asChild>
                          <Link to={`/tickets/${t.id}`}>查看</Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </SectionCard>

          <SectionCard title="操作日志">
            {device.operationLogs.length === 0 ? (
              <p className="text-sm text-muted-foreground">暂无操作记录</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>操作</TableHead>
                    <TableHead>操作人</TableHead>
                    <TableHead>详情</TableHead>
                    <TableHead>时间</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {device.operationLogs.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell>{log.action}</TableCell>
                      <TableCell>{log.operator}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{log.detail}</TableCell>
                      <TableCell className="text-xs">{formatDateTime(log.createdAt)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </SectionCard>
        </div>

        <div className="space-y-6">
          <SectionCard title="售后操作">
            <p className="mb-4 text-xs text-muted-foreground">
              以下操作需二次确认，仅用于售后场景。
            </p>
            {!perms.canDeviceAfterSale && (
              <p className="mb-3 text-xs text-amber-700">当前角色无权限执行解绑 / 换绑操作。</p>
            )}
            <div className="space-y-2">
              <PermissionButton
                allowed={perms.canDeviceAfterSale}
                variant="outline"
                className="w-full"
                onClick={() => setConfirmAction('unbind')}
              >
                解绑设备
              </PermissionButton>
              <PermissionButton
                allowed={perms.canDeviceAfterSale}
                variant="outline"
                className="w-full"
                onClick={() => setConfirmAction('rebind')}
              >
                换绑设备
              </PermissionButton>
            </div>
          </SectionCard>

          <SectionCard title="设备类型说明">
            <p className="text-sm text-muted-foreground">
              {device.type === 'feeder'
                ? '智能喂食器通过 Tuya 平台接入，支持远程投食、摄像头监控和粮筒状态检测。'
                : '宠物项圈通过 CTWing 平台接入，支持 GPS 定位、电量监测和佩戴检测。'}
            </p>
          </SectionCard>
        </div>
      </div>

      <Dialog open={!!confirmAction} onOpenChange={() => setConfirmAction(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {confirmAction === 'unbind' ? '确认解绑设备？' : '确认换绑设备？'}
            </DialogTitle>
            <DialogDescription>
              将对设备 {device.sn} 执行{confirmAction === 'unbind' ? '解绑' : '换绑'}操作。此操作为原型演示。
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmAction(null)}>取消</Button>
            <Button onClick={() => {
              if (!user) return
              appendOperationLog({
                operator: user.name,
                module: '设备管理',
                target: device.sn,
                before: confirmAction === 'unbind' ? `绑定用户: ${device.bindUserPhone ?? '—'}` : `绑定设备: ${device.sn}`,
                after: confirmAction === 'unbind' ? '已解绑' : '换绑流程已发起',
                remark: confirmAction === 'rebind' ? '售后换绑' : '售后解绑',
              })
              showToast(confirmAction === 'unbind' ? '设备已解绑（Mock）' : '换绑流程已发起（Mock）')
              setConfirmAction(null)
            }}>确认</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
