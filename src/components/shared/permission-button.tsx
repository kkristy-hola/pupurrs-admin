import { Button, type ButtonProps } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface PermissionButtonProps extends ButtonProps {
  allowed: boolean
  deniedMessage?: string
}

export function PermissionButton({
  allowed,
  deniedMessage = '当前角色无权限',
  disabled,
  title,
  className,
  ...props
}: PermissionButtonProps) {
  return (
    <Button
      {...props}
      disabled={disabled || !allowed}
      title={!allowed ? deniedMessage : title}
      className={cn(!allowed && 'cursor-not-allowed', className)}
    />
  )
}
