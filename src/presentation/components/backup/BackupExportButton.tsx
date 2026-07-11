import { useRef, useState } from 'react'
import { Button } from '@presentation/components/ui/Button'
import { container } from '@di/container'
import { toast } from '@presentation/components/ui/Toast'

export function BackupExportButton() {
  const [loading, setLoading] = useState(false)

  const handleExport = async () => {
    setLoading(true)
    try {
      const backup = await container.backup.exportBackup('1.0.0')
      container.download.downloadJson(backup.json, backup.fileName)
      toast('Backup exportado com sucesso!', 'success')
    } catch (err) {
      toast(
        err instanceof Error ? err.message : 'Erro ao exportar backup',
        'error',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button onClick={handleExport} disabled={loading} variant="secondary" size="sm">
      {loading ? 'Exportando...' : 'Exportar Backup'}
    </Button>
  )
}
