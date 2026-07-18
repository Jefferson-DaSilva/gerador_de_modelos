interface ProgressBarProps {
  percent: number
  label?: string
  showPercent?: boolean
  variant?: 'default' | 'success' | 'error' | 'warning'
  className?: string
}

const variantColors: Record<string, string> = {
  default: 'bg-blue-600',
  success: 'bg-green-600',
  error: 'bg-red-600',
  warning: 'bg-yellow-500',
}

export function ProgressBar({
  percent,
  label,
  showPercent = true,
  variant = 'default',
  className = '',
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, percent))

  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      {(label || showPercent) && (
        <div className="flex justify-between text-xs text-gray-600">
          {label && <span>{label}</span>}
          {showPercent && <span>{clamped}%</span>}
        </div>
      )}
      <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
        <div
          className={`h-full rounded-full transition-all duration-300 ${variantColors[variant]}`}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  )
}
