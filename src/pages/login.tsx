import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PawPrint } from 'lucide-react'
import { useAuth } from '@/context/auth-context'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [username, setUsername] = useState('admin')
  const [password, setPassword] = useState('123456')
  const [error, setError] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (login(username, password)) {
      navigate('/')
    } else {
      setError('账号或密码错误')
    }
  }

  return (
    <div className="flex min-h-screen">
      <div className="hidden w-1/2 flex-col justify-between bg-primary p-12 text-primary-foreground lg:flex">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
            <PawPrint className="h-5 w-5" />
          </div>
          <span className="text-lg font-semibold">PUPURRS 后台</span>
        </div>
        <div>
          <h1 className="text-3xl font-semibold leading-tight">
            客诉闭环 + 联网设备监管
          </h1>
          <p className="mt-4 max-w-md text-sm text-primary-foreground/80">
            支撑 App 上线后的客服处理与设备售后排查，聚焦工单处理与设备状态监控。
          </p>
        </div>
        <p className="text-xs text-primary-foreground/60">© 2025 PUPURRS · 原型演示系统</p>
      </div>

      <div className="flex flex-1 items-center justify-center p-8">
        <Card className="w-full max-w-md border-0 shadow-none lg:border lg:shadow-sm">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl">登录</CardTitle>
            <CardDescription>使用演示账号登录后台管理系统</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username">账号</Label>
                <Input
                  id="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin / cs / ops"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">密码</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="123456"
                />
              </div>
              {error && <p className="text-sm text-destructive">{error}</p>}
              <Button type="submit" className="w-full">
                登录
              </Button>
            </form>

            <div className="mt-6 rounded-md bg-muted p-4">
              <p className="text-xs font-medium text-muted-foreground">演示账号（密码均为 123456）</p>
              <ul className="mt-2 space-y-1 text-xs text-muted-foreground">
                <li>admin — 管理员</li>
                <li>cs — 客服</li>
                <li>ops — 运营</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
