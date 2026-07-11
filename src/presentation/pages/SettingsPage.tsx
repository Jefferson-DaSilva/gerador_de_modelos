import { useEffect, useState } from 'react'
import { AppLayout } from '@presentation/layouts/AppLayout'
import { DefaultValuesForm } from '@presentation/components/persons/DefaultValuesForm'
import { BackupExportButton } from '@presentation/components/backup/BackupExportButton'
import { BackupImportButton } from '@presentation/components/backup/BackupImportButton'
import { useSettingsStore } from '@presentation/stores/useSettingsStore'
import { usePersonStore } from '@presentation/stores/usePersonStore'
import { toast } from '@presentation/components/ui/Toast'
import type { DefaultValues } from '@domain/schemas/DefaultValuesSchema'

export function SettingsPage() {
  const { defaults, loading, loadDefaults, saveDefaults } = useSettingsStore()
  const { loadPersons } = usePersonStore()
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    loadDefaults()
  }, [loadDefaults])

  const handleSave = async (values: Partial<DefaultValues>) => {
    setSaving(true)
    try {
      await saveDefaults(values)
      toast('Valores padrão salvos!', 'success')
    } catch {
      toast('Erro ao salvar valores padrão', 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleBackupImported = () => {
    loadPersons()
    loadDefaults()
    toast('Backup restaurado com sucesso!', 'success')
  }

  return (
    <AppLayout title="Configurações">
      <div className="flex flex-col gap-8">
        <section>
          <h2 className="mb-4 text-lg font-semibold text-gray-900">Valores Padrão</h2>
          <div className="rounded-lg border border-gray-200 bg-white p-6">
            <DefaultValuesForm
              values={defaults}
              onSave={handleSave}
              loading={saving}
            />
          </div>
        </section>

        <section>
          <h2 className="mb-4 text-lg font-semibold text-gray-900">Backup e Restauro</h2>
          <div className="rounded-lg border border-gray-200 bg-white p-6">
            <p className="mb-4 text-sm text-gray-600">
              Exporte todos os dados (pessoas e configurações) para um ficheiro JSON que pode ser
              importado posteriormente para restaurar os dados.
            </p>
            <div className="flex gap-3">
              <BackupExportButton />
              <BackupImportButton onImported={handleBackupImported} />
            </div>
          </div>
        </section>

        <section>
          <h2 className="mb-4 text-lg font-semibold text-gray-900">Sobre</h2>
          <div className="rounded-lg border border-gray-200 bg-white p-6 text-sm text-gray-600">
            <p><strong>Gerador de Modelos</strong> v1.0.0</p>
            <p className="mt-1">Aplicação 100% offline para processamento de documentos .odt.</p>
            <p className="mt-1">Todos os dados são armazenados localmente no seu navegador.</p>
          </div>
        </section>
      </div>
    </AppLayout>
  )
}
