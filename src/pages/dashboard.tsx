import { Link } from 'react-router-dom'
import {
  Ticket,
  AlertTriangle,
  Wifi,
  WifiOff,
  Bell,
  TrendingUp,
} from 'lucide-react'
import { dashboardStats, highPriorityTickets, recentDeviceAlerts } from '@/mock/dashboard'
import { PageHeader } from '@/components/shared/page-utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { PriorityBadge, TicketStatusBadge } from '@/components/shared/status-badges'
import { formatDateTime } from '@/lib/utils'

const statCards = [
  { label: '今日新增工单', value: dashboardStats.todayNewTickets, icon: TrendingUp, color: 'text-blue-600' },
  { label: '待处理工单', value: dashboardStats.pendingTickets, icon: Ticket, color: 'text-amber-600' },
  { label: 'P0/P1 高优先级', value: dashboardStats.highPriorityTickets, icon: AlertTriangle, color: 'text-red-600' },
  { label: '在线设备数', value: dashboardStats.onlineDevices, icon: Wifi, color: 'text-emerald-600' },
  { label: '离线设备数', value: dashboardStats.offlineDevices, icon: WifiOff, color: 'text-slate-500' },
  { label: '今日设备异常', value: dashboardStats.todayDeviceAlerts, icon: Bell, color: 'text-orange-600' },
]

export default function DashboardPage() {
  return (
    <div>
      <PageHeader title="数据概览" description="客诉闭环与联网设备监管核心指标" />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {statCards.map((card) => (
          <Card key={card.label}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">{card.label}</CardTitle>
              <card.icon className={`h-4 w-4 ${card.color}`} />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{card.value.toLocaleString()}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">近期高优先级工单</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>工单号</TableHead>
                  <TableHead>用户</TableHead>
                  <TableHead>问题类型</TableHead>
                  <TableHead>优先级</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead>操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {highPriorityTickets.map((t) => (
                  <TableRow key={t.id}>
                    <TableCell className="font-mono text-xs">{t.ticketNo}</TableCell>
                    <TableCell>{t.userPhone}</TableCell>
                    <TableCell>{t.problemType}</TableCell>
                    <TableCell><PriorityBadge priority={t.priority} /></TableCell>
                    <TableCell><TicketStatusBadge status={t.status} /></TableCell>
                    <TableCell>
                      <Link to={`/tickets/${t.id}`} className="text-sm text-primary hover:underline">
                        查看
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">近期设备异常</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>设备 SN</TableHead>
                  <TableHead>类型</TableHead>
                  <TableHead>异常类型</TableHead>
                  <TableHead>发生时间</TableHead>
                  <TableHead>用户</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentDeviceAlerts.map((a) => (
                  <TableRow key={a.id}>
                    <TableCell className="font-mono text-xs">{a.sn}</TableCell>
                    <TableCell>{a.deviceType}</TableCell>
                    <TableCell className="text-destructive">{a.alertType}</TableCell>
                    <TableCell className="text-xs">{formatDateTime(a.occurredAt)}</TableCell>
                    <TableCell>{a.userPhone}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
