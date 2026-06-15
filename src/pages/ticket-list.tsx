import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search } from 'lucide-react'
import { tickets, maskPhone } from '@/mock/tickets'
import { PageHeader, PaginationBar, usePagination } from '@/components/shared/page-utils'
import { PriorityBadge, TicketStatusBadge, InternalAlertBadge } from '@/components/shared/status-badges'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { formatDateTime } from '@/lib/utils'
import type { TicketPriority, TicketStatus, ProblemType } from '@/types'
import { TICKET_STATUS_LABELS } from '@/types'

export default function TicketListPage() {
  const [status, setStatus] = useState<string>('all')
  const [priority, setPriority] = useState<string>('all')
  const [problemType, setProblemType] = useState<string>('all')
  const [phone, setPhone] = useState('')
  const [deviceSn, setDeviceSn] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')

  const filtered = useMemo(() => {
    return tickets.filter((t) => {
      if (status !== 'all' && t.status !== status) return false
      if (priority !== 'all' && t.priority !== priority) return false
      if (problemType !== 'all' && t.problemType !== problemType) return false
      if (phone && !t.userPhone.includes(phone)) return false
      if (deviceSn && (!t.deviceSn || !t.deviceSn.includes(deviceSn))) return false
      if (dateFrom && t.submittedAt < dateFrom) return false
      if (dateTo && t.submittedAt > dateTo + 'T23:59:59') return false
      return true
    })
  }, [status, priority, problemType, phone, deviceSn, dateFrom, dateTo])

  const { page, setPage, totalPages, paginated, total, pageSize } = usePagination(filtered, 8)

  const resetFilters = () => {
    setStatus('all')
    setPriority('all')
    setProblemType('all')
    setPhone('')
    setDeviceSn('')
    setDateFrom('')
    setDateTo('')
    setPage(1)
  }

  return (
    <div>
      <PageHeader title="工单列表" description="客诉工单查询与处理入口" />

      <Card className="mb-4">
        <CardContent className="pt-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2">
              <Label>工单状态</Label>
              <Select value={status} onValueChange={(v) => { setStatus(v); setPage(1) }}>
                <SelectTrigger><SelectValue placeholder="全部" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部</SelectItem>
                  {(Object.entries(TICKET_STATUS_LABELS) as [TicketStatus, string][]).map(([k, v]) => (
                    <SelectItem key={k} value={k}>{v}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>优先级</Label>
              <Select value={priority} onValueChange={(v) => { setPriority(v); setPage(1) }}>
                <SelectTrigger><SelectValue placeholder="全部" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部</SelectItem>
                  {(['P0', 'P1', 'P2', 'P3'] as TicketPriority[]).map((p) => (
                    <SelectItem key={p} value={p}>{p}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>问题类型</Label>
              <Select value={problemType} onValueChange={(v) => { setProblemType(v); setPage(1) }}>
                <SelectTrigger><SelectValue placeholder="全部" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部</SelectItem>
                  {(['设备离线', '投食异常', '摄像头故障', '定位不准', '电量异常', '绑定失败', '其他'] as ProblemType[]).map((p) => (
                    <SelectItem key={p} value={p}>{p}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>用户手机号</Label>
              <Input placeholder="搜索手机号" value={phone} onChange={(e) => { setPhone(e.target.value); setPage(1) }} />
            </div>
            <div className="space-y-2">
              <Label>设备 SN</Label>
              <Input placeholder="搜索 SN" value={deviceSn} onChange={(e) => { setDeviceSn(e.target.value); setPage(1) }} />
            </div>
            <div className="space-y-2">
              <Label>创建时间（起）</Label>
              <Input type="date" value={dateFrom} onChange={(e) => { setDateFrom(e.target.value); setPage(1) }} />
            </div>
            <div className="space-y-2">
              <Label>创建时间（止）</Label>
              <Input type="date" value={dateTo} onChange={(e) => { setDateTo(e.target.value); setPage(1) }} />
            </div>
            <div className="flex items-end">
              <Button variant="outline" onClick={resetFilters}>重置筛选</Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>工单号</TableHead>
                <TableHead>用户手机号</TableHead>
                <TableHead>问题类型</TableHead>
                <TableHead>关联设备</TableHead>
                <TableHead>优先级</TableHead>
                <TableHead>内部告警状态</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>创建时间</TableHead>
                <TableHead>负责人</TableHead>
                <TableHead>操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginated.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={10} className="h-24 text-center text-muted-foreground">
                    <Search className="mx-auto mb-2 h-5 w-5" />
                    暂无匹配的工单
                  </TableCell>
                </TableRow>
              ) : (
                paginated.map((t) => (
                  <TableRow key={t.id} className={t.priority === 'P0' ? 'bg-red-50/50' : undefined}>
                    <TableCell className="font-mono text-xs">{t.ticketNo}</TableCell>
                    <TableCell>{maskPhone(t.userPhone)}</TableCell>
                    <TableCell>{t.problemType}</TableCell>
                    <TableCell className="font-mono text-xs">{t.deviceSn ?? '—'}</TableCell>
                    <TableCell><PriorityBadge priority={t.priority} /></TableCell>
                    <TableCell>
                      {t.priority === 'P0' || t.priority === 'P1' ? (
                        <InternalAlertBadge status={t.feishuAlert.status} />
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell><TicketStatusBadge status={t.status} /></TableCell>
                    <TableCell className="text-xs whitespace-nowrap">{formatDateTime(t.submittedAt)}</TableCell>
                    <TableCell>{t.assignee}</TableCell>
                    <TableCell>
                      <Button variant="link" size="sm" className="h-auto p-0" asChild>
                        <Link to={`/tickets/${t.id}`}>查看详情</Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
          <PaginationBar page={page} totalPages={totalPages} total={total} pageSize={pageSize} onPageChange={setPage} />
        </CardContent>
      </Card>
    </div>
  )
}
