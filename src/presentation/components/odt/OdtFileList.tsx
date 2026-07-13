import { Button } from '@presentation/components/ui/Button'

interface OdtFileInfo {
  id: string
  fileName: string
  size: number
}

interface OdtFileListProps {
  files: OdtFileInfo[]
  onRemove: (id: string) => void
  onClear: () => void
  onDownload: (id: string) => void
  onDownloadAll: () => void
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function OdtFileList({
  files,
  onRemove,
  onClear,
  onDownload,
  onDownloadAll,
}: OdtFileListProps) {
  if (files.length === 0) {
    return null
  }

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm font-medium text-gray-700">
          {files.length} ficheiro{files.length > 1 ? 's' : ''} carregado{files.length > 1 ? 's' : ''}
        </span>
        <div className="flex gap-2">
          <Button onClick={onDownloadAll} variant="secondary" size="sm">
            Download de todos
          </Button>
          <button onClick={onClear} className="text-xs text-gray-500 hover:text-red-600">
            Limpar todos
          </button>
        </div>
      </div>
      <div className="flex flex-col gap-2">
        {files.map((file) => (
          <div
            key={file.id}
            className="flex items-center justify-between rounded-lg border border-gray-200 bg-white p-3"
          >
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-gray-800">
                {file.fileName}
              </p>
              <p className="text-xs text-gray-500">{formatSize(file.size)}</p>
            </div>
            <div className="ml-2 flex items-center gap-1">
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
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
