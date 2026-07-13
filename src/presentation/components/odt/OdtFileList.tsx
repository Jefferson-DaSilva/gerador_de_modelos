import { ProgressBar } from '@presentation/components/ui/ProgressBar'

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
  onDownload?: (id: string) => void
  isProcessing: boolean
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function OdtFileList({ files, onRemove, onClear, onDownload, isProcessing }: OdtFileListProps) {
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
                  <p className="mt-0.5 text-xs text-red-700">{file.error}</p>
                )}
                {file.status === 'processing' && (
                  <ProgressBar
                    percent={file.percent}
                    variant="default"
                    className="mt-1"
                    showPercent={false}
                  />
                )}
                {file.status === 'completed' && (
                  <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
                    <svg className="h-3 w-3" aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Concluído
                  </span>
                )}
              </div>
              <div className="ml-2 flex items-center gap-1">
                {file.status !== 'processing' && !isProcessing && (
                  <button
                    onClick={() => onRemove(file.id)}
                    className="rounded p-2 text-gray-500 hover:bg-gray-100 hover:text-red-600"
                    title="Remover"
                    aria-label={`Remover ${file.fileName}`}
                  >
                    <svg className="h-5 w-5" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}
                {file.status === 'processing' && (
                  <span className="text-xs text-blue-600">{file.percent}%</span>
                )}
                {file.status === 'completed' && onDownload && (
                  <button
                    onClick={() => onDownload(file.id)}
                    className="rounded p-2 text-gray-500 hover:bg-gray-100 hover:text-blue-600"
                    title="Download"
                    aria-label={`Download ${file.fileName}`}
                  >
                    <svg className="h-5 w-5" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                  </button>
                )}
                {file.status === 'completed' && !onDownload && (
                  <svg className="h-5 w-5 text-green-600" aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                )}
                {file.status === 'failed' && (
                  <svg className="h-5 w-5 text-red-600" aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                )}
                {file.status === 'cancelled' && (
                  <svg className="h-5 w-5 text-gray-400" aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
