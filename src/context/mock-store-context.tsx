import { createContext, useContext, useState, type ReactNode } from 'react'
import type { BackendAccount, OperationLog } from '@/types'
import { initialOperationLogs } from '@/mock/operationLogs'
import { initialBackendAccounts } from '@/mock/accounts'

interface AppendLogInput {
  operator: string
  ip?: string
  module: string
  target: string
  before: string
  after: string
  remark?: string
}

interface MockStoreContextType {
  operationLogs: OperationLog[]
  backendAccounts: BackendAccount[]
  appendOperationLog: (input: AppendLogInput) => void
  updateBackendAccounts: (updater: (prev: BackendAccount[]) => BackendAccount[]) => void
  recordLogin: (operator: string, username: string, ip?: string) => void
}

const MockStoreContext = createContext<MockStoreContextType | null>(null)

function nowIso() {
  return new Date().toISOString().slice(0, 19)
}

export function MockStoreProvider({ children }: { children: ReactNode }) {
  const [operationLogs, setOperationLogs] = useState<OperationLog[]>(initialOperationLogs)
  const [backendAccounts, setBackendAccounts] = useState<BackendAccount[]>(initialBackendAccounts)

  const appendOperationLog = (input: AppendLogInput) => {
    const entry: OperationLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      operator: input.operator,
      operatedAt: nowIso(),
      ip: input.ip ?? '10.0.1.55',
      module: input.module,
      target: input.target,
      before: input.before,
      after: input.after,
      remark: input.remark ?? '',
    }
    setOperationLogs((prev) => [entry, ...prev])
  }

  const recordLogin = (operator: string, username: string, ip = '10.0.1.55') => {
    appendOperationLog({
      operator,
      ip,
      module: '登录',
      target: username,
      before: '—',
      after: '登录成功',
    })
    setBackendAccounts((prev) =>
      prev.map((a) =>
        a.username === username ? { ...a, lastLoginAt: nowIso(), lastLoginIp: ip } : a
      )
    )
  }

  return (
    <MockStoreContext.Provider
      value={{
        operationLogs,
        backendAccounts,
        appendOperationLog,
        updateBackendAccounts: (updater) => setBackendAccounts(updater),
        recordLogin,
      }}
    >
      {children}
    </MockStoreContext.Provider>
  )
}

export function useMockStore() {
  const ctx = useContext(MockStoreContext)
  if (!ctx) throw new Error('useMockStore must be used within MockStoreProvider')
  return ctx
}
