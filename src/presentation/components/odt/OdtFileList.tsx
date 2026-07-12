import { ProgressBar } from '@presentation/components/ui/ProgressBar'
import { Button } from '@presentation/components/ui/Button'

interface OdtFileInfo {
  id: string
  fileName: string
  size: number
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled'
  percent: number
  error?: string
  replacedTags?: number
}

interface OdtFileListProps {
  files: OdtFileInfo[]
  onRemove: (id: string) => void
  onClear: () => void
  isProcessing: boolean
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function OdtFileList({ files, onRemove, onClear, isProcessing }: OdtFileListProps) {
  if (files.length === 0) {
    return null
  }

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm font-medium text-gray-700">
          {files.length} ficheiro{files.length > 1 ? 's' : ''} carregado{files.length > 1 ? 's' : ''}
        </span>
        {!isProcessing && files.some((f) => f.status !== 'pending') && (
          <button onClick={onClear} className="text-xs text-gray-500 hover:text-red-600">
            Limpar resultados
          </button>
        )}
      </div>
      <div className="flex flex-col gap-2">
        {files.map((file) => (
          <div
            key={file.id}
            className={`rounded-lg border p-3 ${
              file.status === 'failed' || file.status === 'cancelled'
                ? 'border-red-200 bg-red-50'
                : file.status === 'completed'
                  ? 'border-green-200 bg-green-50'
                  : 'border-gray-200 bg-white'
            }`}
          >
            <div className="flex items-start justify-between">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-gray-800">
                  {file.fileName}
                </p>
                <p className="text-xs text-gray-500">{formatSize(file.size)}</p>
                {file.status === 'completed' && file.replacedTags !== undefined && (
                  <p className="mt-0.5 text-xs text-green-700">
                    {file.replacedTags} tag{file.replacedTags !== 1 ? 's' : ''} substituída{file.replacedTags !== 1 ? 's' : ''}
                  </p>
                )}
                {file.status === 'failed' && file.error && (
                  <p className="mt-0.5 text-xs text-red-600">{file.error}</p>
                )}
                {(file.status === 'processing' || file.status === 'completed') && (
                  <ProgressBar
                    percent={file.percent}
                    variant={file.status === 'completed' ? 'success' : 'default'}
                    className="mt-1"
                    showPercent={false}
                  />
                )}
              </div>
              <div className="ml-2 flex items-center gap-1">
                {file.status === 'pending' && !isProcessing && (
                  <button
                    onClick={() => onRemove(file.id)}
                    className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-red-600"
                    title="Remover"
                  >
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}
                {file.status === 'processing' && (
                  <span className="text-xs text-blue-600">{file.percent}%</span>
                )}
                {file.status === 'completed' && (
                  <svg className="h-5 w-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                )}
                {file.status === 'failed' && (
                  <svg className="h-5 w-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                )}
                {file.status === 'cancelled' && (
                  <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636a9 9 0 11-12.728 0 9 9 0 0112.728 0zM12 8v4" />
                  </svg>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
