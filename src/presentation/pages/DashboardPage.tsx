import { useEffect, useState } from 'react'
import { AppLayout } from '@presentation/layouts/AppLayout'
import { usePersonStore } from '@presentation/stores/usePersonStore'
import { useOdtStore } from '@presentation/stores/useOdtStore'
import { useSettingsStore } from '@presentation/stores/useSettingsStore'
import { PersonForm } from '@presentation/components/persons/PersonForm'
import { PersonList } from '@presentation/components/persons/PersonList'
import { OdtUploadArea } from '@presentation/components/odt/OdtUploadArea'
import { OdtFileList } from '@presentation/components/odt/OdtFileList'
import { OdtProcessPanel } from '@presentation/components/odt/OdtProcessPanel'
import { BackupExportButton } from '@presentation/components/backup/BackupExportButton'
import { BackupImportButton } from '@presentation/components/backup/BackupImportButton'
import { Button } from '@presentation/components/ui/Button'
import { toast } from '@presentation/components/ui/Toast'
import type { Person } from '@domain/entities/Person'
import type { PersonFormData, PersonFormOutput } from '@domain/schemas/PersonSchema'
import { PersonFormSchema } from '@domain/schemas/PersonSchema'
import { container } from '@di/container'

export function DashboardPage() {
  const {
    persons,
    selectedPersonId,
    loading: personsLoading,
    loadPersons,
    createPerson,
    updatePerson,
    deletePerson,
    selectPerson,
  } = usePersonStore()

  const {
    files,
    isProcessing,
    addFiles,
    removeFile,
    clearFiles,
    processFiles,
    cancelProcessing,
  } = useOdtStore()

  const { defaults, loadDefaults } = useSettingsStore()

  const [editingPerson, setEditingPerson] = useState<Person | null>(null)

  useEffect(() => {
    loadPersons()
    loadDefaults()
  }, [loadPersons, loadDefaults])

  const selectedPerson = persons.find((p) => p.id === selectedPersonId) ?? null

  const handleCreatePerson = async (data: PersonFormData) => {
    const parsed = PersonFormSchema.parse(data)
    await createPerson(parsed)
    toast('Pessoa cadastrada com sucesso!', 'success')
  }

  const handleUpdatePerson = async (id: string, data: PersonFormData) => {
    const parsed = PersonFormSchema.parse(data)
    await updatePerson(id, parsed)
    setEditingPerson(null)
    toast('Pessoa atualizada com sucesso!', 'success')
  }

  const handleDeletePerson = async (id: string) => {
    if (confirm('Tem certeza que deseja remover esta pessoa?')) {
      await deletePerson(id)
      toast('Pessoa removida.', 'info')
    }
  }

  const handleEditPerson = (person: Person) => {
    setEditingPerson(person)
  }

  const handleProcessFiles = async () => {
    let tagValueMap: Record<string, string> = {}

    if (selectedPerson) {
      tagValueMap = selectedPerson.toTagMap()
    }

    for (const [key, value] of Object.entries(defaults)) {
      const upperKey = key.toUpperCase()
      if (!tagValueMap[upperKey] && value) {
        tagValueMap[upperKey] = value
      }
    }

    const tagEntries = Object.entries(tagValueMap).filter(([, v]) => v)
    if (tagEntries.length === 0) {
      toast('Selecione uma pessoa ou configure valores padrão antes de processar.', 'error')
      return
    }

    try {
      await processFiles(tagValueMap)
      const succeeded = useOdtStore.getState().files.filter((f) => f.status === 'completed').length
      const failed = useOdtStore.getState().files.filter((f) => f.status === 'failed').length
      if (succeeded > 0 && failed === 0) {
        toast(`${succeeded} ficheiro(s) processado(s) com sucesso!`, 'success')
      } else if (succeeded > 0 && failed > 0) {
        toast(`${succeeded} sucesso, ${failed} falha(s).`, 'info')
      } else if (failed > 0) {
        toast(`${failed} ficheiro(s) com erro. Verifique os detalhes.`, 'error')
      }
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Erro ao processar', 'error')
    }
  }

  const handleDownloadAll = () => {
    const completed = files.filter((f) => f.status === 'completed' && f.blob)
    if (completed.length === 0) return
    const results = completed.map((f) => ({
      docId: f.id,
      fileName: f.fileName,
      status: 'completed' as const,
      blob: f.blob!,
    }))
    container.download.downloadBatch(results)
  }

  const handleDownloadSingle = (fileId: string) => {
    const file = files.find((f) => f.id === fileId)
    if (file?.blob) {
      container.download.downloadBlob(file.blob, file.fileName)
    }
  }

  const handleBackupImported = () => {
    loadPersons()
    loadDefaults()
  }

  const pendingFiles = files.filter((f) => f.status === 'pending')
  const completedFiles = files.filter((f) => f.status === 'completed')
  const processingFiles = files.filter((f) => f.status === 'processing')

  const overallProgress = files.length > 0
    ? Math.round(files.reduce((sum, f) => sum + f.percent, 0) / files.length)
    : 0

  return (
    <AppLayout title="Dashboard">
      <div className="flex gap-6">
        {/* Painel Esquerdo - Pessoas */}
        <div className="w-80 flex-shrink-0">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-gray-900">Pessoas</h2>
            <div className="flex gap-1">
              <BackupExportButton />
              <BackupImportButton onImported={handleBackupImported} />
            </div>
          </div>

          {/* Formulário */}
          <div className="mb-4 rounded-lg border border-gray-200 bg-white p-4">
            <h3 className="mb-3 text-sm font-medium text-gray-700">
              {editingPerson ? 'Editar Pessoa' : 'Nova Pessoa'}
            </h3>
            <PersonForm
              initialData={editingPerson}
              onSubmit={
                editingPerson
                  ? (data) => handleUpdatePerson(editingPerson.id, data)
                  : handleCreatePerson
              }
              onCancel={editingPerson ? () => setEditingPerson(null) : undefined}
            />
          </div>

          {/* Lista */}
          <PersonList
            persons={persons}
            selectedId={selectedPersonId}
            loading={personsLoading}
            onSelect={selectPerson}
            onEdit={handleEditPerson}
            onDelete={handleDeletePerson}
          />
        </div>

        {/* Painel Central - Modelos ODT */}
        <div className="flex-1">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-gray-900">Modelos ODT</h2>
            {selectedPerson && (
              <p className="text-sm text-blue-700">
                Pessoa selecionada: <strong>{selectedPerson.name}</strong>
              </p>
            )}
          </div>

          <div className="mb-4">
            <OdtUploadArea
              onFilesSelected={addFiles}
              disabled={isProcessing}
            />
          </div>

          <OdtFileList
            files={files}
            onRemove={removeFile}
            onClear={clearFiles}
            isProcessing={isProcessing}
          />

          <div className="mt-4">
            <OdtProcessPanel
              filesCount={pendingFiles.length}
              isProcessing={isProcessing}
              hasPendingFiles={pendingFiles.length > 0}
              onProcess={handleProcessFiles}
              onCancel={cancelProcessing}
              onDownloadAll={handleDownloadAll}
              hasCompletedFiles={completedFiles.length > 0}
              overallProgress={overallProgress}
            />
          </div>

          {/* Downloads individuais */}
          {completedFiles.length > 0 && !isProcessing && (
            <div className="mt-4">
              <h3 className="mb-2 text-sm font-medium text-gray-700">Ficheiros processados</h3>
              <div className="flex flex-wrap gap-2">
                {completedFiles.map((file) => (
                  <Button
                    key={file.id}
                    size="sm"
                    variant="secondary"
                    onClick={() => handleDownloadSingle(file.id)}
                  >
                    {file.fileName}
                    {file.replacedTags !== undefined && ` (${file.replacedTags} tags)`}
                  </Button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  )
}
