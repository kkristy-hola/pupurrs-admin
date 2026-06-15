import { useState } from 'react'
import { Plus, Pencil } from 'lucide-react'
import { PageHeader, PaginationBar, usePagination } from '@/components/shared/page-utils'
import { PermissionButton } from '@/components/shared/permission-button'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useAuth } from '@/context/auth-context'
import { useMockStore } from '@/context/mock-store-context'
import { PERMISSION_MATRIX } from '@/mock/auth'
import { formatDateTime } from '@/lib/utils'
import { ROLE_LABELS, type BackendAccount, type UserRole } from '@/types'

const emptyForm = {
  username: '',
  name: '',
  contact: '',
  role: 'cs' as UserRole,
}

export default function AccountManagementPage() {
  const { user } = useAuth()
  const { backendAccounts, updateBackendAccounts, appendOperationLog } = useMockStore()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<BackendAccount | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [toast, setToast] = useState('')

  const { page, setPage, totalPages, paginated, total, pageSize } = usePagination(backendAccounts, 8)

  const showToast = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(''), 2500)
  }

  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm)
    setDialogOpen(true)
  }

  const openEdit = (account: BackendAccount) => {
    setEditing(account)
    setForm({
      username: account.username,
      name: account.name,
      contact: account.contact,
      role: account.role,
    })
    setDialogOpen(true)
  }

  const handleSave = () => {
    if (!user) return
    if (editing) {
      updateBackendAccounts((prev) =>
        prev.map((a) =>
          a.id === editing.id
            ? { ...a, name: form.name, contact: form.contact, role: form.role }
            : a
        )
      )
      if (editing.role !== form.role) {
        appendOperationLog({
          operator: user.name,
          module: '权限管理',
          target: `${form.username} / ${form.name}`,
          before: `角色: ${ROLE_LABELS[editing.role]}`,
          after: `角色: ${ROLE_LABELS[form.role]}`,
        })
      }
      appendOperationLog({
        operator: user.name,
        module: '账号管理',
        target: `${form.username} / ${form.name}`,
        before: `联系方式: ${editing.contact}`,
        after: `联系方式: ${form.contact}`,
        remark: editing.role !== form.role ? '同时更新角色' : '',
      })
      showToast('账号已更新')
    } else {
      const newAccount: BackendAccount = {
        id: `ba-${Date.now()}`,
        username: form.username,
        name: form.name,
        contact: form.contact,
        role: form.role,
        enabled: true,
        lastLoginAt: null,
        lastLoginIp: null,
      }
      updateBackendAccounts((prev) => [...prev, newAccount])
      appendOperationLog({
        operator: user.name,
        module: '账号管理',
        target: `${form.username} / ${form.name}`,
        before: '—',
        after: `创建账号，角色：${ROLE_LABELS[form.role]}`,
      })
      showToast('账号已创建')
    }
    setDialogOpen(false)
  }

  const toggleEnabled = (account: BackendAccount) => {
    if (!user) return
    updateBackendAccounts((prev) =>
      prev.map((a) => (a.id === account.id ? { ...a, enabled: !a.enabled } : a))
    )
    appendOperationLog({
      operator: user.name,
      module: '账号管理',
      target: `${account.username} / ${account.name}`,
      before: `状态: ${account.enabled ? '启用' : '禁用'}`,
      after: `状态: ${account.enabled ? '禁用' : '启用'}`,
    })
    showToast(account.enabled ? '账号已禁用' : '账号已启用')
  }

  return (
    <div>
      <div className="flex items-start justify-between">
        <PageHeader title="账号管理" description="后台账号与权限管理（仅管理员）" />
        <PermissionButton allowed onClick={openCreate}>
          <Plus className="mr-1 h-4 w-4" />
          新建账号
        </PermissionButton>
      </div>

      {toast && (
        <div className="mb-4 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm text-emerald-800">
          {toast}
        </div>
      )}

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-base">角色权限矩阵</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            {PERMISSION_MATRIX.map((row) => (
              <div key={row.role} className="rounded-md border p-4">
                <p className="mb-2 text-sm font-semibold">{row.role}</p>
                <ul className="space-y-1 text-xs text-muted-foreground">
                  {row.permissions.map((p) => (
                    <li key={p}>• {p}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>账号</TableHead>
                <TableHead>姓名</TableHead>
                <TableHead>手机号 / 邮箱</TableHead>
                <TableHead>角色</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>最近登录</TableHead>
                <TableHead>最近登录 IP</TableHead>
                <TableHead>操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginated.map((account) => (
                <TableRow key={account.id} className={!account.enabled ? 'opacity-60' : undefined}>
                  <TableCell className="font-mono text-xs">{account.username}</TableCell>
                  <TableCell>{account.name}</TableCell>
                  <TableCell>{account.contact}</TableCell>
                  <TableCell><Badge variant="outline">{ROLE_LABELS[account.role]}</Badge></TableCell>
                  <TableCell>
                    <Badge variant={account.enabled ? 'success' : 'secondary'}>
                      {account.enabled ? '启用' : '禁用'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs whitespace-nowrap">
                    {account.lastLoginAt ? formatDateTime(account.lastLoginAt) : '—'}
                  </TableCell>
                  <TableCell className="font-mono text-xs">{account.lastLoginIp ?? '—'}</TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button variant="ghost" size="sm" onClick={() => openEdit(account)}>
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => toggleEnabled(account)}>
                        {account.enabled ? '禁用' : '启用'}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <PaginationBar page={page} totalPages={totalPages} total={total} pageSize={pageSize} onPageChange={setPage} />
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? '编辑账号' : '新建账号'}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="space-y-2">
              <Label>账号</Label>
              <Input
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                disabled={!!editing}
              />
            </div>
            <div className="space-y-2">
              <Label>姓名</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>手机号 / 邮箱</Label>
              <Input value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>角色</Label>
              <Select value={form.role} onValueChange={(v) => setForm({ ...form, role: v as UserRole })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {(Object.entries(ROLE_LABELS) as [UserRole, string][]).map(([k, v]) => (
                    <SelectItem key={k} value={k}>{v}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>取消</Button>
            <Button onClick={handleSave}>保存</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
