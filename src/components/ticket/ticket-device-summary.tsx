import { getDeviceBySn } from '@/mock/devices'
import { InfoGrid } from '@/components/shared/page-utils'
import { OnlineBadge } from '@/components/shared/status-badges'
import { Badge } from '@/components/ui/badge'
import { formatDateTime } from '@/lib/utils'

interface TicketDeviceSummaryProps {
  deviceSn: string
  bindUserPhone?: string
  bindPetName?: string
}

export function TicketDeviceSummary({ deviceSn, bindUserPhone, bindPetName }: TicketDeviceSummaryProps) {
  const device = getDeviceBySn(deviceSn)
  if (!device) {
    return <p className="text-sm text-muted-foreground">未找到关联设备数据</p>
  }

  const userPhone = bindUserPhone ?? device.bindUserPhone ?? '—'
  const petName = bindPetName ?? device.bindPetName ?? '—'

  if (device.type === 'feeder' && device.feederExtra) {
    return (
      <InfoGrid
        items={[
          { label: 'SN', value: <span className="font-mono">{device.sn}</span> },
          { label: 'Tuya devId', value: <span className="font-mono text-xs">{device.feederExtra.tuyaDevId}</span> },
          { label: '在线状态', value: <OnlineBadge online={device.online} /> },
          { label: '最近在线时间', value: formatDateTime(device.lastHeartbeat) },
          { label: '粮筒状态', value: <Badge variant={device.feederExtra.hopperStatus === '正常' ? 'success' : 'warning'}>{device.feederExtra.hopperStatus}</Badge> },
          { label: '电源状态', value: device.feederExtra.powerStatus },
          { label: '摄像头状态', value: <Badge variant={device.feederExtra.cameraStatus === '正常' ? 'success' : 'warning'}>{device.feederExtra.cameraStatus}</Badge> },
          { label: '固件版本', value: device.firmware },
          { label: '批次', value: device.batch },
          { label: '绑定用户', value: userPhone },
          { label: '绑定宠物', value: petName },
        ]}
      />
    )
  }

  if (device.type === 'collar' && device.collarExtra) {
    return (
      <InfoGrid
        items={[
          { label: 'SN', value: <span className="font-mono">{device.sn}</span> },
          { label: 'IMEI', value: <span className="font-mono text-xs">{device.collarExtra.imei}</span> },
          { label: 'CTWing 设备号', value: <span className="font-mono text-xs">{device.collarExtra.ctwDeviceId}</span> },
          { label: '在线状态', value: <OnlineBadge online={device.online} /> },
          { label: '电量', value: `${device.collarExtra.battery}%` },
          { label: '定位状态', value: <Badge variant={device.collarExtra.locationStatus === '定位正常' ? 'success' : 'warning'}>{device.collarExtra.locationStatus}</Badge> },
          { label: '最近定位时间', value: formatDateTime(device.collarExtra.lastLocationAt) },
          { label: '佩戴状态', value: device.collarExtra.wearStatus },
          { label: '最近上报时间', value: formatDateTime(device.collarExtra.lastReportAt) },
          { label: '固件版本', value: device.firmware },
          { label: '批次', value: device.batch },
          { label: '绑定用户', value: userPhone },
          { label: '绑定宠物', value: petName },
        ]}
      />
    )
  }

  return (
    <InfoGrid
      items={[
        { label: 'SN', value: device.sn },
        { label: '在线状态', value: <OnlineBadge online={device.online} /> },
        { label: '最近心跳', value: formatDateTime(device.lastHeartbeat) },
        { label: '固件版本', value: device.firmware },
        { label: '批次', value: device.batch },
      ]}
    />
  )
}
