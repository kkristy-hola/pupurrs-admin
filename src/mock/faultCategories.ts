import type { FaultCategory } from '@/types'

export const faultCategoriesData: FaultCategory[] = [
  { id: 'fc1', level1: 'App 使用问题', level2: '登录失败', showInApp: true, defaultPriority: 'P2', enabled: true, sort: 1 },
  { id: 'fc2', level1: 'App 使用问题', level2: '页面异常', showInApp: true, defaultPriority: 'P2', enabled: true, sort: 2 },
  { id: 'fc3', level1: 'App 使用问题', level2: '闪退', showInApp: true, defaultPriority: 'P2', enabled: true, sort: 3 },
  { id: 'fc4', level1: '账号与绑定', level2: '无法绑定', showInApp: true, defaultPriority: 'P1', enabled: true, sort: 4 },
  { id: 'fc5', level1: '账号与绑定', level2: '解绑失败', showInApp: true, defaultPriority: 'P2', enabled: true, sort: 5 },
  { id: 'fc6', level1: '账号与绑定', level2: '换绑失败', showInApp: true, defaultPriority: 'P2', enabled: true, sort: 6 },
  { id: 'fc7', level1: '喂食器问题', level2: '设备离线', showInApp: true, defaultPriority: 'P0', enabled: true, sort: 7 },
  { id: 'fc8', level1: '喂食器问题', level2: '投食失败', showInApp: true, defaultPriority: 'P1', enabled: true, sort: 8 },
  { id: 'fc9', level1: '喂食器问题', level2: '摄像头异常', showInApp: true, defaultPriority: 'P1', enabled: true, sort: 9 },
  { id: 'fc10', level1: '喂食器问题', level2: '激光异常', showInApp: true, defaultPriority: 'P2', enabled: true, sort: 10 },
  { id: 'fc11', level1: '喂食器问题', level2: '粮筒异常', showInApp: true, defaultPriority: 'P1', enabled: true, sort: 11 },
  { id: 'fc12', level1: '项圈问题', level2: '定位异常', showInApp: true, defaultPriority: 'P1', enabled: true, sort: 12 },
  { id: 'fc13', level1: '项圈问题', level2: '佩戴异常', showInApp: true, defaultPriority: 'P2', enabled: true, sort: 13 },
  { id: 'fc14', level1: '项圈问题', level2: '电量异常', showInApp: true, defaultPriority: 'P2', enabled: true, sort: 14 },
  { id: 'fc15', level1: '项圈问题', level2: '数据不上报', showInApp: true, defaultPriority: 'P1', enabled: true, sort: 15 },
  { id: 'fc16', level1: '网络问题', level2: 'Wi-Fi 配网失败', showInApp: true, defaultPriority: 'P2', enabled: true, sort: 16 },
  { id: 'fc17', level1: '网络问题', level2: '设备掉线', showInApp: true, defaultPriority: 'P0', enabled: true, sort: 17 },
  { id: 'fc18', level1: '网络问题', level2: '网络异常', showInApp: true, defaultPriority: 'P2', enabled: true, sort: 18 },
  { id: 'fc19', level1: '订单 / 会员', level2: '兑换码问题', showInApp: true, defaultPriority: 'P2', enabled: true, sort: 19 },
  { id: 'fc20', level1: '订单 / 会员', level2: '优惠券问题', showInApp: true, defaultPriority: 'P3', enabled: true, sort: 20 },
  { id: 'fc21', level1: '订单 / 会员', level2: '会员权益异常', showInApp: true, defaultPriority: 'P2', enabled: true, sort: 21 },
  { id: 'fc22', level1: '其他反馈', level2: '建议', showInApp: true, defaultPriority: 'P3', enabled: true, sort: 22 },
  { id: 'fc23', level1: '其他反馈', level2: '投诉', showInApp: true, defaultPriority: 'P2', enabled: true, sort: 23 },
  { id: 'fc24', level1: '其他反馈', level2: '咨询', showInApp: true, defaultPriority: 'P3', enabled: true, sort: 24 },
]

export function getCategoryLabel(cat: FaultCategory) {
  return `${cat.level1} / ${cat.level2}`
}

export function getEnabledCategoryOptions(categories: FaultCategory[]) {
  return categories
    .filter((c) => c.enabled)
    .sort((a, b) => a.sort - b.sort)
    .map((c) => ({
      value: getCategoryLabel(c),
      label: getCategoryLabel(c),
      defaultPriority: c.defaultPriority,
    }))
}
