import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search } from 'lucide-react'
import { devices, maskPhone } from '@/mock/devices'
import { PageHeader, PaginationBar, usePagination } from '@/components/shared/page-utils'
import { OnlineBadge } from '@/components/shared/status-badges'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { formatDateTime } from '@/lib/utils'

export default function DeviceListPage() {
  const [sn, setSn] = useState('')
  const [imei, setImei] = useState('')
  const [tuyaDevId, setTuyaDevId] = useState('')
  const [ctwDeviceId, setCtwDeviceId] = useState('')
  const [phone, setPhone] = useState('')

  const filtered = useMemo(() => {
    return devices.filter((d) => {
      if (sn && !d.sn.toLowerCase().includes(sn.toLowerCase())) return false
      if (imei && !d.collarExtra?.imei?.includes(imei)) return false
      if (tuyaDevId && !d.feederExtra?.tuyaDevId?.includes(tuyaDevId)) return false
      if (ctwDeviceId && !d.collarExtra?.ctwDeviceId?.includes(ctwDeviceId)) return false
      if (phone && (!d.bindUserPhone || !d.bindUserPhone.includes(phone))) return false
      return true
    })
  }, [sn, imei, tuyaDevId, ctwDeviceId, phone])

  const { page, setPage, totalPages, paginated, total, pageSize } = usePagination(filtered, 8)

  const reset = () => {
    setSn('')
    setImei('')
    setTuyaDevId('')
    setCtwDeviceId('')
    setPhone('')
    setPage(1)
  }

  return (
    <div>
      <PageHeader title="设备列表" description="联网设备监管与售后排查" />

      <Card className="mb-4">
        <CardContent className="pt-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-2">
              <Label>设备 SN</Label>
              <Input placeholder="搜索 SN" value={sn} onChange={(e) => { setSn(e.target.value); setPage(1) }} />
            </div>
            <div className="space-y-2">
              <Label>IMEI</Label>
              <Input placeholder="项圈 IMEI" value={imei} onChange={(e) => { setImei(e.target.value); setPage(1) }} />
            </div>
            <div className="space-y-2">
              <Label>Tuya devId</Label>
              <Input placeholder="喂食器 devId" value={tuyaDevId} onChange={(e) => { setTuyaDevId(e.target.value); setPage(1) }} />
            </div>
            <div className="space-y-2">
              <Label>CTWing 设备号</Label>
              <Input placeholder="项圈 CTWing ID" value={ctwDeviceId} onChange={(e) => { setCtwDeviceId(e.target.value); setPage(1) }} />
            </div>
            <div className="space-y-2">
              <Label>用户手机号</Label>
              <Input placeholder="绑定用户手机号" value={phone} onChange={(e) => { setPhone(e.target.value); setPage(1) }} />
            </div>
            <div className="flex items-end">
              <Button variant="outline" onClick={reset}>重置</Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>设备 SN</TableHead>
                <TableHead>设备类型</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead>绑定用户</TableHead>
                <TableHead>绑定宠物</TableHead>
                <TableHead>在线状态</TableHead>
                <TableHead>最近心跳</TableHead>
                <TableHead>固件版本</TableHead>
                <TableHead>批次</TableHead>
                <TableHead>关联工单</TableHead>
                <TableHead>操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginated.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={11} className="h-24 text-center text-muted-foreground">
                    <Search className="mx-auto mb-2 h-5 w-5" />
                    暂无匹配的设备
                  </TableCell>
                </TableRow>
              ) : (
                paginated.map((d) => (
                  <TableRow key={d.id}>
                    <TableCell className="font-mono text-xs">{d.sn}</TableCell>
                    <TableCell>{d.deviceTypeLabel}</TableCell>
                    <TableCell className="text-xs">{d.sku}</TableCell>
                    <TableCell>{maskPhone(d.bindUserPhone)}</TableCell>
                    <TableCell>{d.bindPetName ?? '—'}</TableCell>
                    <TableCell><OnlineBadge online={d.online} /></TableCell>
                    <TableCell className="text-xs whitespace-nowrap">{formatDateTime(d.lastHeartbeat)}</TableCell>
                    <TableCell>{d.firmware}</TableCell>
                    <TableCell>{d.batch}</TableCell>
                    <TableCell>{d.relatedTicketCount}</TableCell>
                    <TableCell>
                      <Button variant="link" size="sm" className="h-auto p-0" asChild>
                        <Link to={`/devices/${d.id}`}>查看详情</Link>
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
