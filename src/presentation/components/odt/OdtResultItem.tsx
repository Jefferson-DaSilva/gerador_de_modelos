import type { ProcessOdtFileResult } from '@application/dto/ProcessOdtDTO'
import { Button } from '@presentation/components/ui/Button'
import { container } from '@di/container'

interface OdtResultItemProps {
  result: ProcessOdtFileResult
}

export function OdtResultItem({ result }: OdtResultItemProps) {
  const handleDownload = () => {
    if (result.blob) {
      container.download.downloadBlob(result.blob, result.fileName)
    }
  }

  if (result.status === 'completed' && result.blob) {
    return (
      <Button onClick={handleDownload} size="sm" variant="secondary">
        Download {result.fileName}
      </Button>
    )
  }

  return null
}
