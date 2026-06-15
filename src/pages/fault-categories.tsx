import { useState } from 'react'
import { Plus, Pencil } from 'lucide-react'
import { faultCategoriesData, getCategoryLabel } from '@/mock/faultCategories'
import { PageHeader, PaginationBar, usePagination } from '@/components/shared/page-utils'
import { PriorityBadge } from '@/components/shared/status-badges'
import { PermissionButton } from '@/components/shared/permission-button'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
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
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useAuth } from '@/context/auth-context'
import { useMockStore } from '@/context/mock-store-context'
import { getRolePermissions } from '@/mock/auth'
import type { FaultCategory, TicketPriority } from '@/types'

const emptyForm: Omit<FaultCategory, 'id'> = {
  level1: '',
  level2: '',
  showInApp: true,
  defaultPriority: 'P2',
  enabled: true,
  sort: 99,
}

export default function FaultCategoryPage() {
  const { user } = useAuth()
  const { appendOperationLog } = useMockStore()
  const perms = getRolePermissions(user?.role ?? 'ops')
  const [categories, setCategories] = useState(faultCategoriesData)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<FaultCategory | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [search, setSearch] = useState('')

  const filtered = categories.filter(
    (c) => !search || c.level1.includes(search) || c.level2.includes(search)
  )

  const { page, setPage, totalPages, paginated, total, pageSize } = usePagination(filtered, 10)

  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm)
    setDialogOpen(true)
  }

  const openEdit = (cat: FaultCategory) => {
    setEditing(cat)
    setForm({
      level1: cat.level1,
      level2: cat.level2,
      showInApp: cat.showInApp,
      defaultPriority: cat.defaultPriority,
      enabled: cat.enabled,
      sort: cat.sort,
    })
    setDialogOpen(true)
  }

  const handleSave = () => {
    if (!perms.canEditFaultCategory || !user) return
    const label = `${form.level1} / ${form.level2}`
    if (editing) {
      setCategories((prev) =>
        prev.map((c) => (c.id === editing.id ? { ...c, ...form } : c))
      )
      appendOperationLog({
        operator: user.name,
        module: '故障分类',
        target: label,
        before: getCategoryLabel(editing),
        after: label,
      })
    } else {
      setCategories((prev) => [...prev, { ...form, id: `fc${Date.now()}` }])
      appendOperationLog({
        operator: user.name,
        module: '故障分类',
        target: label,
        before: '—',
        after: `新增分类: ${label}`,
      })
    }
    setDialogOpen(false)
  }

  const toggleEnabled = (cat: FaultCategory) => {
    if (!perms.canEditFaultCategory || !user) return
    setCategories((prev) =>
      prev.map((c) => (c.id === cat.id ? { ...c, enabled: !c.enabled } : c))
    )
    appendOperationLog({
      operator: user.name,
      module: '故障分类',
      target: getCategoryLabel(cat),
      before: cat.enabled ? '启用' : '禁用',
      after: cat.enabled ? '禁用' : '启用',
    })
  }

  return (
    <div>
      <div className="flex items-start justify-between">
        <PageHeader title="故障分类字典" description="App 客诉问题分类与默认优先级配置" />
        <PermissionButton allowed={perms.canEditFaultCategory} onClick={openCreate}>
          <Plus className="mr-1 h-4 w-4" />
          新增分类
        </PermissionButton>
      </div>

      {!perms.canEditFaultCategory && (
        <div className="mb-4 rounded-md border border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-800">
          当前角色仅可查看故障分类，不可编辑。
        </div>
      )}

      <Card className="mb-4">
        <CardContent className="pt-6">
          <div className="max-w-sm space-y-2">
            <Label>搜索分类</Label>
            <Input
              placeholder="一级 / 二级分类"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1) }}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>一级分类</TableHead>
                <TableHead>二级分类</TableHead>
                <TableHead>展示给 App</TableHead>
                <TableHead>默认优先级</TableHead>
                <TableHead>启用状态</TableHead>
                <TableHead>排序</TableHead>
                <TableHead>操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginated.map((cat) => (
                <TableRow key={cat.id} className={!cat.enabled ? 'opacity-60' : undefined}>
                  <TableCell>{cat.level1}</TableCell>
                  <TableCell>{cat.level2}</TableCell>
                  <TableCell>
                    <Badge variant={cat.showInApp ? 'success' : 'secondary'}>
                      {cat.showInApp ? '是' : '否'}
                    </Badge>
                  </TableCell>
                  <TableCell><PriorityBadge priority={cat.defaultPriority} /></TableCell>
                  <TableCell>
                    <Badge variant={cat.enabled ? 'success' : 'secondary'}>
                      {cat.enabled ? '启用' : '禁用'}
                    </Badge>
                  </TableCell>
                  <TableCell>{cat.sort}</TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <PermissionButton
                        allowed={perms.canEditFaultCategory}
                        variant="ghost"
                        size="sm"
                        onClick={() => openEdit(cat)}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </PermissionButton>
                      <PermissionButton
                        allowed={perms.canEditFaultCategory}
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleEnabled(cat)}
                      >
                        {cat.enabled ? '禁用' : '启用'}
                      </PermissionButton>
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
            <DialogTitle>{editing ? '编辑分类' : '新增分类'}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="space-y-2">
              <Label>一级分类</Label>
              <Input value={form.level1} onChange={(e) => setForm({ ...form, level1: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>二级分类</Label>
              <Input value={form.level2} onChange={(e) => setForm({ ...form, level2: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>展示给 App</Label>
              <Select
                value={form.showInApp ? 'yes' : 'no'}
                onValueChange={(v) => setForm({ ...form, showInApp: v === 'yes' })}
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="yes">是</SelectItem>
                  <SelectItem value="no">否</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>默认优先级</Label>
              <Select
                value={form.defaultPriority}
                onValueChange={(v) => setForm({ ...form, defaultPriority: v as TicketPriority })}
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {(['P0', 'P1', 'P2', 'P3'] as TicketPriority[]).map((p) => (
                    <SelectItem key={p} value={p}>{p}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>排序</Label>
              <Input
                type="number"
                value={form.sort}
                onChange={(e) => setForm({ ...form, sort: Number(e.target.value) })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>取消</Button>
            <PermissionButton allowed={perms.canEditFaultCategory} onClick={handleSave}>保存</PermissionButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
