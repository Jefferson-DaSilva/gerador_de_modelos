import { useState, useEffect } from 'react'
import { Button } from '@presentation/components/ui/Button'
import { Pagination } from '@presentation/components/ui/Pagination'

interface OdtFileInfo {
  id: string
  fileName: string
  size: number
}

interface OdtFileListProps {
  files: OdtFileInfo[]
  selectedIds: Set<string>
  onToggleSelect: (id: string) => void
  onToggleSelectAll: () => void
  onRemove: (id: string) => void
  onClear: () => void
  onDownload: (id: string) => void
  onDownloadAll: () => void
  pageSize?: number
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function OdtFileList({
  files,
  selectedIds,
  onToggleSelect,
  onToggleSelectAll,
  onRemove,
  onClear,
  onDownload,
  onDownloadAll,
  pageSize = 8,
}: OdtFileListProps) {
  const [page, setPage] = useState(1)
  const pageCount = Math.max(1, Math.ceil(files.length / pageSize))

  useEffect(() => {
    if (page > pageCount) setPage(pageCount)
  }, [page, pageCount])

  if (files.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center py-8 text-center text-sm text-gray-500">
        Nenhum ficheiro .odt encontrado na pasta.
      </div>
    )
  }

  const allSelected = selectedIds.size === files.length
  const someSelected = selectedIds.size > 0 && selectedIds.size < files.length

  const start = (page - 1) * pageSize
  const pageItems = files.slice(start, start + pageSize)

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="mb-2 flex flex-shrink-0 items-center justify-between gap-2">
        <span className="text-sm font-medium text-gray-700">
          {files.length} ficheiro{files.length > 1 ? 's' : ''} carregado{files.length > 1 ? 's' : ''}
        </span>
        <div className="flex gap-2">
          <Button
            onClick={onDownloadAll}
            variant="secondary"
            size="sm"
            disabled={selectedIds.size === 0}
          >
            Baixar selecionados ({selectedIds.size})
          </Button>
          <button onClick={onClear} className="text-xs text-gray-500 hover:text-red-600">
            Limpar todos
          </button>
        </div>
      </div>
      <div className="mb-2 flex flex-shrink-0 items-center gap-2">
        <input
          type="checkbox"
          checked={allSelected}
          ref={(el) => {
            if (el) el.indeterminate = someSelected
          }}
          onChange={onToggleSelectAll}
          className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
          aria-label="Selecionar todos os modelos"
        />
        <label className="text-xs text-gray-500">
          {selectedIds.size} de {files.length} selecionados
        </label>
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto xl:overflow-hidden">
        {pageItems.map((file) => (
          <div
            key={file.id}
            className="flex items-center justify-between rounded-lg border border-gray-200 bg-white p-3"
          >
            <div className="flex min-w-0 items-center gap-3">
              <input
                type="checkbox"
                checked={selectedIds.has(file.id)}
                onChange={() => onToggleSelect(file.id)}
                className="h-4 w-4 flex-shrink-0 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                aria-label={`Selecionar ${file.fileName}`}
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-gray-800">
                  {file.fileName}
                </p>
                <p className="text-xs text-gray-500">{formatSize(file.size)}</p>
              </div>
            </div>
            <div className="ml-2 flex flex-shrink-0 items-center gap-1">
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
      <Pagination
        page={page}
        pageCount={pageCount}
        onPageChange={setPage}
        totalItems={files.length}
        pageSize={pageSize}
      />
    </div>
  )
}
