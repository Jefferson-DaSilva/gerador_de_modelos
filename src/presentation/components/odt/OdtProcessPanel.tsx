import { Button } from '@presentation/components/ui/Button'
import { ProgressBar } from '@presentation/components/ui/ProgressBar'

interface OdtProcessPanelProps {
  filesCount: number
  isProcessing: boolean
  hasPendingFiles: boolean
  onProcess: () => void
  onCancel: () => void
  onDownloadAll: () => void
  hasCompletedFiles: boolean
  overallProgress: number
}

export function OdtProcessPanel({
  filesCount,
  isProcessing,
  hasPendingFiles,
  onProcess,
  onCancel,
  onDownloadAll,
  hasCompletedFiles,
  overallProgress,
}: OdtProcessPanelProps) {
  if (filesCount === 0 && !hasCompletedFiles) return null

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-gray-200 bg-gray-50 p-4">
      {isProcessing && (
        <ProgressBar
          percent={overallProgress}
          label="Processando..."
          variant="default"
        />
      )}

      <div className="flex flex-wrap gap-2">
        {hasPendingFiles && !isProcessing && (
          <Button onClick={onProcess} variant="primary">
            Processar {filesCount} ficheiro{filesCount > 1 ? 's' : ''}
          </Button>
        )}

        {isProcessing && (
          <Button onClick={onCancel} variant="danger">
            Cancelar
          </Button>
        )}

        {hasCompletedFiles && !isProcessing && (
          <Button onClick={onDownloadAll} variant="secondary">
            Download de todos
          </Button>
        )}
      </div>
    </div>
  )
}
