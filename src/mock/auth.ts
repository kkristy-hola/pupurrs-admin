import type { UserRole } from '@/types'

export interface RolePermissions {
  canAccessAccountManagement: boolean
  canCreateAccount: boolean
  canEditAccount: boolean
  canDisableAccount: boolean
  canEditFaultCategory: boolean
  canProcessTicket: boolean
  canCloseTicket: boolean
  canTransferTicket: boolean
  canDeviceAfterSale: boolean
  canViewOnly: boolean
}

export function getRolePermissions(role: UserRole): RolePermissions {
  switch (role) {
    case 'admin':
      return {
        canAccessAccountManagement: true,
        canCreateAccount: true,
        canEditAccount: true,
        canDisableAccount: true,
        canEditFaultCategory: true,
        canProcessTicket: true,
        canCloseTicket: true,
        canTransferTicket: true,
        canDeviceAfterSale: true,
        canViewOnly: false,
      }
    case 'cs':
      return {
        canAccessAccountManagement: false,
        canCreateAccount: false,
        canEditAccount: false,
        canDisableAccount: false,
        canEditFaultCategory: false,
        canProcessTicket: true,
        canCloseTicket: true,
        canTransferTicket: true,
        canDeviceAfterSale: true,
        canViewOnly: false,
      }
    case 'ops':
      return {
        canAccessAccountManagement: false,
        canCreateAccount: false,
        canEditAccount: false,
        canDisableAccount: false,
        canEditFaultCategory: false,
        canProcessTicket: false,
        canCloseTicket: false,
        canTransferTicket: false,
        canDeviceAfterSale: false,
        canViewOnly: true,
      }
    default:
      return {
        canAccessAccountManagement: false,
        canCreateAccount: false,
        canEditAccount: false,
        canDisableAccount: false,
        canEditFaultCategory: false,
        canProcessTicket: false,
        canCloseTicket: false,
        canTransferTicket: false,
        canDeviceAfterSale: false,
        canViewOnly: true,
      }
  }
}

export const PERMISSION_MATRIX = [
  {
    role: '管理员',
    permissions: [
      '账号管理、权限管理',
      '故障分类维护',
      '查看 / 处理工单',
      '设备解绑 / 换绑',
      '查看操作日志',
    ],
  },
  {
    role: '客服',
    permissions: [
      '查看 / 处理工单',
      '查看用户 / 宠物 / 设备',
      '添加备注、回复用户',
      '申请 / 执行解绑 / 换绑',
      '转交技术 / 硬件、关闭工单',
    ],
  },
  {
    role: '运营',
    permissions: [
      '查看数据概览',
      '查看工单（只读）',
      '查看设备（只读）',
      '查看故障分类（只读）',
      '不可执行高危操作',
    ],
  },
] as const

export const MOCK_ACCOUNTS: Record<string, { password: string; user: { username: string; name: string; role: UserRole; roleLabel: string } }> = {
  admin: {
    password: '123456',
    user: { username: 'admin', name: '张管理', role: 'admin', roleLabel: '管理员' },
  },
  cs: {
    password: '123456',
    user: { username: 'cs', name: '李客服', role: 'cs', roleLabel: '客服' },
  },
  ops: {
    password: '123456',
    user: { username: 'ops', name: '王运营', role: 'ops', roleLabel: '运营' },
  },
}

export function login(username: string, password: string) {
  const account = MOCK_ACCOUNTS[username]
  if (account && account.password === password && account.user) {
    return account.user
  }
  return null
}
