import type { BackendAccount } from '@/types'

export const initialBackendAccounts: BackendAccount[] = [
  {
    id: 'ba1',
    username: 'admin',
    name: '张管理',
    contact: 'admin@pupurrs.com',
    role: 'admin',
    enabled: true,
    lastLoginAt: '2025-06-15T08:00:00',
    lastLoginIp: '10.0.1.12',
  },
  {
    id: 'ba2',
    username: 'cs',
    name: '李客服',
    contact: '13800001111',
    role: 'cs',
    enabled: true,
    lastLoginAt: '2025-06-15T07:55:00',
    lastLoginIp: '10.0.1.55',
  },
  {
    id: 'ba3',
    username: 'ops',
    name: '王运营',
    contact: 'ops@pupurrs.com',
    role: 'ops',
    enabled: true,
    lastLoginAt: '2025-06-14T18:30:00',
    lastLoginIp: '10.0.1.88',
  },
  {
    id: 'ba4',
    username: 'cs_li2',
    name: '赵客服',
    contact: '13900002222',
    role: 'cs',
    enabled: false,
    lastLoginAt: '2025-06-01T09:00:00',
    lastLoginIp: '10.0.1.66',
  },
]
