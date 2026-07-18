import { useEffect, useState } from 'react'
import { DefaultValuesForm } from '@presentation/components/persons/DefaultValuesForm'
import { BackupExportButton } from '@presentation/components/backup/BackupExportButton'
import { BackupImportButton } from '@presentation/components/backup/BackupImportButton'
import { useSettingsStore } from '@presentation/stores/useSettingsStore'
import { useModelsFolderStore } from '@presentation/stores/useModelsFolderStore'
import { usePersonStore } from '@presentation/stores/usePersonStore'
import { toast } from '@presentation/components/ui/Toast'
import type { DefaultValues } from '@domain/schemas/DefaultValuesSchema'

export function SettingsPage() {
  const { defaults, loadDefaults, saveDefaults } = useSettingsStore()
  const { loadPersons } = usePersonStore()
  const { folders, activeFolderId, addFolder, removeFolder, setActiveFolder, restoreFolders } = useModelsFolderStore()
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    loadDefaults()
    restoreFolders()
  }, [loadDefaults, restoreFolders])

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
    <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 overflow-y-auto py-4 lg:grid-cols-2 xl:overflow-hidden">
      {/* Coluna esquerda */}
      <div className="flex flex-col gap-4">
        <section className="flex flex-shrink-0 flex-col">
          <h2 className="mb-2 text-base font-semibold text-gray-900">Pastas de Modelos ODT</h2>
          <div className="flex flex-1 flex-col rounded-lg border border-gray-200 bg-white p-4">
            <p className="mb-3 text-sm text-gray-600">
              Selecione as pastas do seu computador que contêm modelos .odt.
              Pode alternar entre elas no painel do Dashboard.
            </p>

            {folders.length > 0 && (
              <ul className="mb-3 max-h-48 flex-1 divide-y divide-gray-100 overflow-y-auto rounded-md border border-gray-200">
                {folders.map((folder) => (
                  <li key={folder.id} className="flex items-center justify-between px-3 py-2">
                    <div className="flex items-center gap-3">
                      <span
                        className={`inline-block h-2 w-2 rounded-full ${
                          folder.id === activeFolderId ? 'bg-green-500' : 'bg-gray-300'
                        }`}
                      />
                      <span className="text-sm font-medium text-gray-900">{folder.folderName}</span>
                      {folder.id === activeFolderId && (
                        <span className="text-xs font-medium text-green-600">Ativa</span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {folder.id !== activeFolderId && (
                        <button
                          type="button"
                          onClick={() => setActiveFolder(folder.id)}
                          className="rounded-md px-3 py-1.5 text-xs font-medium text-blue-600 hover:bg-blue-50"
                        >
                          Definir como ativa
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          void removeFolder(folder.id)
                        }}
                        className="rounded-md px-3 py-1.5 text-xs text-red-600 hover:bg-red-50"
                      >
                        Remover
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            {folders.length === 0 && (
              <p className="mb-3 text-sm text-gray-400">
                Nenhuma pasta configurada. Adicione uma pasta para começar.
              </p>
            )}

            <button
              type="button"
              onClick={() => void addFolder()}
              className="mt-auto rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Adicionar Pasta
            </button>
          </div>
        </section>

        <section className="flex flex-shrink-0 flex-col">
          <h2 className="mb-2 text-base font-semibold text-gray-900">Valores Padrão</h2>
          <div className="rounded-lg border border-gray-200 bg-white p-4">
            <DefaultValuesForm
              values={defaults}
              onSave={handleSave}
              loading={saving}
            />
          </div>
        </section>
      </div>

      {/* Coluna direita */}
      <div className="flex flex-col gap-4">
        <section className="flex flex-shrink-0 flex-col">
          <h2 className="mb-2 text-base font-semibold text-gray-900">Backup e Restauro</h2>
          <div className="rounded-lg border border-gray-200 bg-white p-4">
            <p className="mb-3 text-sm text-gray-600">
              Exporte todos os dados (pessoas e configurações) para um ficheiro JSON que pode ser
              importado posteriormente para restaurar os dados.
            </p>
            <div className="flex gap-3">
              <BackupExportButton />
              <BackupImportButton onImported={handleBackupImported} />
            </div>
          </div>
        </section>

        <section className="flex flex-shrink-0 flex-col">
          <h2 className="mb-2 text-base font-semibold text-gray-900">Sobre</h2>
          <div className="rounded-lg border border-gray-200 bg-white p-4 text-sm text-gray-600">
            <p><strong>Gerador de Documentos</strong> v1.0.0</p>
            <p className="mt-1">Aplicação 100% offline para processamento de documentos .odt.</p>
            <p className="mt-1">Todos os dados são armazenados localmente no seu navegador.</p>
          </div>
        </section>
      </div>
    </div>
  )
}
