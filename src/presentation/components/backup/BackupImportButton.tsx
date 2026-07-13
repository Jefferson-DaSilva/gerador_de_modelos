import { useRef, useState } from 'react'
import { Button } from '@presentation/components/ui/Button'
import { container } from '@di/container'
import { toast } from '@presentation/components/ui/Toast'

interface BackupImportButtonProps {
  onImported: () => void
}

export function BackupImportButton({ onImported }: BackupImportButtonProps) {
  const [loading, setLoading] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleClick = () => {
    inputRef.current?.click()
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setLoading(true)
    try {
      const text = await file.text()
      const result = await container.backup.importBackup(text, '1.0.0')
      toast(
        `Backup importado! ${result.importedPersons} pessoa(s) adicionada(s).`,
        'success',
      )
      onImported()
    } catch (err) {
      toast(
        err instanceof Error ? err.message : 'Erro ao importar backup',
        'error',
      )
    } finally {
      setLoading(false)
      if (inputRef.current) {
        inputRef.current.value = ''
      }
    }
  }

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept=".json"
        onChange={handleFileChange}
        className="hidden"
      />
      <Button onClick={handleClick} disabled={loading} variant="secondary" size="sm">
        {loading ? 'Importando...' : 'Importar Backup'}
      </Button>
    </>
  )
}
