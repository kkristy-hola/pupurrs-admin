import { useMemo, useState } from 'react'
import { useMockStore } from '@/context/mock-store-context'
import { PageHeader, PaginationBar, usePagination } from '@/components/shared/page-utils'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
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

export default function OperationLogPage() {
  const { operationLogs } = useMockStore()
  const [operator, setOperator] = useState('')
  const [module, setModule] = useState('all')
  const [target, setTarget] = useState('')

  const filtered = useMemo(() => {
    return operationLogs.filter((log) => {
      if (operator && !log.operator.includes(operator)) return false
      if (module !== 'all' && log.module !== module) return false
      if (target && !log.target.includes(target)) return false
      return true
    })
  }, [operationLogs, operator, module, target])

  const { page, setPage, totalPages, paginated, total, pageSize } = usePagination(filtered, 8)

  const modules = [...new Set(operationLogs.map((l) => l.module))]

  return (
    <div>
      <PageHeader title="操作日志" description="后台操作审计记录" />

      <Card className="mb-4">
        <CardContent className="pt-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label>操作人</Label>
              <Input placeholder="搜索操作人" value={operator} onChange={(e) => { setOperator(e.target.value); setPage(1) }} />
            </div>
            <div className="space-y-2">
              <Label>操作模块</Label>
              <Select value={module} onValueChange={(v) => { setModule(v); setPage(1) }}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部</SelectItem>
                  {modules.map((m) => (
                    <SelectItem key={m} value={m}>{m}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>操作对象</Label>
              <Input placeholder="工单号 / SN 等" value={target} onChange={(e) => { setTarget(e.target.value); setPage(1) }} />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>操作人</TableHead>
                <TableHead>操作时间</TableHead>
                <TableHead>操作 IP</TableHead>
                <TableHead>操作模块</TableHead>
                <TableHead>操作对象</TableHead>
                <TableHead>操作前内容</TableHead>
                <TableHead>操作后内容</TableHead>
                <TableHead>备注</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginated.map((log) => (
                <TableRow key={log.id} className={log.module.includes('V2') ? 'opacity-70' : undefined}>
                  <TableCell>{log.operator}</TableCell>
                  <TableCell className="text-xs whitespace-nowrap">{formatDateTime(log.operatedAt)}</TableCell>
                  <TableCell className="font-mono text-xs">{log.ip}</TableCell>
                  <TableCell>
                    {log.module.includes('V2') ? (
                      <Badge variant="outline">{log.module}</Badge>
                    ) : (
                      log.module
                    )}
                  </TableCell>
                  <TableCell className="font-mono text-xs">{log.target}</TableCell>
                  <TableCell className="max-w-[140px] truncate text-sm text-muted-foreground" title={log.before}>{log.before}</TableCell>
                  <TableCell className="max-w-[140px] truncate text-sm" title={log.after}>{log.after}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{log.remark || '—'}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <PaginationBar page={page} totalPages={totalPages} total={total} pageSize={pageSize} onPageChange={setPage} />
        </CardContent>
      </Card>
    </div>
  )
}
