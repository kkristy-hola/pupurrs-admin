import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Ticket,
  Cpu,
  BookOpen,
  ScrollText,
  LogOut,
  PawPrint,
  Users,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/context/auth-context'
import { getRolePermissions } from '@/mock/auth'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'

const navItems = [
  { to: '/', label: '数据概览', icon: LayoutDashboard, roles: 'all' as const },
  { to: '/tickets', label: '工单管理', icon: Ticket, roles: 'all' as const },
  { to: '/devices', label: '设备管理', icon: Cpu, roles: 'all' as const },
  { to: '/fault-categories', label: '故障分类', icon: BookOpen, roles: 'all' as const },
  { to: '/operation-logs', label: '操作日志', icon: ScrollText, roles: 'all' as const },
  { to: '/accounts', label: '账号管理', icon: Users, roles: 'admin' as const },
]

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const perms = getRolePermissions(user?.role ?? 'ops')

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const visibleNav = navItems.filter((item) => {
    if (item.roles === 'admin') return perms.canAccessAccountManagement
    return true
  })

  return (
    <div className="flex min-h-screen">
      <aside className="fixed inset-y-0 left-0 z-30 flex w-60 flex-col border-r bg-card">
        <div className="flex h-14 items-center gap-2 border-b px-4">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <PawPrint className="h-4 w-4" />
          </div>
          <div>
            <p className="text-sm font-semibold">PUPURRS</p>
            <p className="text-[10px] text-muted-foreground">后台管理系统</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {visibleNav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                )
              }
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t p-3">
          <p className="px-3 text-xs text-muted-foreground">一期：客诉闭环 + 设备监管</p>
        </div>
      </aside>

      <div className="flex flex-1 flex-col pl-60">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b bg-background/95 px-6 backdrop-blur">
          <p className="text-sm text-muted-foreground">智能宠物设备客服与售后管理平台</p>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-medium">{user?.name}</p>
              <Badge variant="outline" className="text-[10px]">
                {user?.roleLabel}
              </Badge>
            </div>
            <Separator orientation="vertical" className="h-8" />
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="mr-1 h-4 w-4" />
              退出
            </Button>
          </div>
        </header>

        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  )
}
