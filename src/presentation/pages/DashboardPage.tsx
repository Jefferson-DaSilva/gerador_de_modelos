import { useEffect, useCallback, useRef } from 'react'
import { AppLayout } from '@presentation/layouts/AppLayout'
import { usePersonStore } from '@presentation/stores/usePersonStore'
import { useOdtStore } from '@presentation/stores/useOdtStore'
import { useSettingsStore } from '@presentation/stores/useSettingsStore'
import { PersonForm } from '@presentation/components/persons/PersonForm'
import { PersonList } from '@presentation/components/persons/PersonList'
import { OdtUploadArea } from '@presentation/components/odt/OdtUploadArea'
import { OdtFileList } from '@presentation/components/odt/OdtFileList'
import { OdtProcessPanel } from '@presentation/components/odt/OdtProcessPanel'
import { toast } from '@presentation/components/ui/Toast'
import type { Person } from '@domain/entities/Person'
import type { PersonFormData } from '@domain/schemas/PersonSchema'
import { PersonFormSchema } from '@domain/schemas/PersonSchema'
import { container } from '@di/container'

function buildTagMap(
  person: Person | null,
  defaults: Record<string, string>,
): Record<string, string> {
  const tagValueMap: Record<string, string> = {}

  if (person) {
    Object.assign(tagValueMap, person.toTagMap())
  }

  for (const [key, value] of Object.entries(defaults)) {
    const upperKey = key.toUpperCase()
    if (!tagValueMap[upperKey] && value) {
      tagValueMap[upperKey] = value
    }
  }

  return tagValueMap
}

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
    saveStatus,
    setSaveStatus,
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

  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const pendingSaveData = useRef<{ id: string; data: PersonFormData } | null>(null)

  useEffect(() => {
    loadPersons()
    loadDefaults()
  }, [loadPersons, loadDefaults])

  const selectedPerson = persons.find((p) => p.id === selectedPersonId) ?? null

  const handleSelectPerson = useCallback(
    (id: string) => {
      selectPerson(id)
    },
    [selectPerson],
  )

  const handleNewPerson = useCallback(() => {
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current)
      debounceTimer.current = null
    }
    selectPerson(null)
  }, [selectPerson])

  const handleCreatePerson = async (data: PersonFormData) => {
    const parsed = PersonFormSchema.parse(data)
    await createPerson(parsed)
    toast('Pessoa cadastrada com sucesso!', 'success')
  }

  const handleAutosave = useCallback(
    (formData: PersonFormData) => {
      if (!selectedPersonId) return

      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current)
      }

      pendingSaveData.current = { id: selectedPersonId, data: formData }

      debounceTimer.current = setTimeout(async () => {
        const pending = pendingSaveData.current
        if (!pending) return

        const parseResult = PersonFormSchema.safeParse(pending.data)
        if (!parseResult.success) {
          setSaveStatus(selectedPersonId, 'error')
          return
        }

        setSaveStatus(selectedPersonId, 'saving')
        try {
          await updatePerson(pending.id, parseResult.data)
          setSaveStatus(selectedPersonId, 'saved')
          useOdtStore.getState().resetResults()
        } catch {
          setSaveStatus(selectedPersonId, 'error')
        }
      }, 500)
    },
    [selectedPersonId, updatePerson, setSaveStatus],
  )

  const flushPendingAutosave = useCallback(async (): Promise<Person | null> => {
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current)
      debounceTimer.current = null
    }

    const pending = pendingSaveData.current
    if (!pending) return selectedPerson

    const parseResult = PersonFormSchema.safeParse(pending.data)
    if (!parseResult.success) return selectedPerson

    setSaveStatus(pending.id, 'saving')
    try {
      await updatePerson(pending.id, parseResult.data)
      setSaveStatus(pending.id, 'saved')
      pendingSaveData.current = null
      useOdtStore.getState().resetResults()
      return usePersonStore.getState().persons.find((p) => p.id === pending.id) ?? null
    } catch {
      setSaveStatus(pending.id, 'error')
      return selectedPerson
    }
  }, [selectedPerson, updatePerson, setSaveStatus])

  const handleDeletePerson = async (id: string) => {
    if (confirm('Tem certeza que deseja remover esta pessoa?')) {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current)
        debounceTimer.current = null
      }
      await deletePerson(id)
      toast('Pessoa removida.', 'info')
    }
  }

  const handleProcessFiles = async () => {
    const person = await flushPendingAutosave()
    const tagValueMap = buildTagMap(person, defaults)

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

  const handleDownloadAll = async () => {
    const person = await flushPendingAutosave()

    const currentFiles = useOdtStore.getState().files
    const completedFiles = currentFiles.filter((f) => f.status === 'completed' && f.blob)
    const pendingFiles = currentFiles.filter((f) => !f.blob && f.file)

    const tagValueMap = buildTagMap(person, defaults)
    const results: { docId: string; fileName: string; status: 'completed'; blob: Blob }[] = []

    for (const fileEntry of completedFiles) {
      results.push({
        docId: fileEntry.id,
        fileName: fileEntry.fileName,
        status: 'completed',
        blob: fileEntry.blob!,
      })
    }

    for (const fileEntry of pendingFiles) {
      try {
        const result = await container.processOdt.execute({
          files: [{ id: fileEntry.id, file: fileEntry.file }],
          tagValueMap,
          concurrency: 1,
        })
        const completed = result.results[0]
        if (completed?.status === 'completed' && completed.blob) {
          results.push({
            docId: fileEntry.id,
            fileName: fileEntry.fileName,
            status: 'completed',
            blob: completed.blob,
          })
        }
      } catch {
        toast(`Erro ao processar "${fileEntry.fileName}"`, 'error')
      }
    }

    if (results.length === 0) {
      toast('Nenhum ficheiro pôde ser gerado.', 'error')
      return
    }

    await container.download.downloadBatch(results)
  }

  const handleDownloadSingle = async (fileId: string) => {
    const person = await flushPendingAutosave()

    const fileEntry = useOdtStore.getState().files.find((f) => f.id === fileId)
    if (!fileEntry) return

    if (fileEntry.blob && !pendingSaveData.current) {
      container.download.downloadBlob(fileEntry.blob, fileEntry.fileName)
      return
    }

    if (!fileEntry.file) {
      toast('Ficheiro de origem não disponível para processamento.', 'error')
      return
    }

    const tagValueMap = buildTagMap(person, defaults)

    try {
      const result = await container.processOdt.execute({
        files: [{ id: fileEntry.id, file: fileEntry.file }],
        tagValueMap,
        concurrency: 1,
      })
      const completed = result.results[0]
      if (completed?.status === 'completed' && completed.blob) {
        container.download.downloadBlob(completed.blob, fileEntry.fileName)
      } else {
        toast(completed?.error ?? 'Erro ao gerar o documento.', 'error')
      }
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Erro ao gerar o documento.', 'error')
    }
  }

  const pendingFiles = files.filter((f) => f.status === 'pending')
  const completedFiles = files.filter((f) => f.status === 'completed')

  const overallProgress = files.length > 0
    ? Math.round(files.reduce((sum, f) => sum + f.percent, 0) / files.length)
    : 0

  const currentSaveStatus = selectedPersonId ? (saveStatus[selectedPersonId] ?? 'idle') : 'idle'

  return (
    <AppLayout title="Dashboard">
      <div className="flex gap-6">
        {/* Painel Esquerdo - Pessoas */}
        <div className="w-80 flex-shrink-0">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-gray-900">Pessoas</h2>
          </div>

          {/* Formulário */}
          <div className="mb-4 rounded-lg border border-gray-200 bg-white p-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-medium text-gray-700">
                {selectedPerson ? `Editar: ${selectedPerson.name}` : 'Nova Pessoa'}
              </h3>
              {selectedPerson && (
                <button
                  onClick={handleNewPerson}
                  className="text-xs text-blue-600 hover:text-blue-800"
                  type="button"
                >
                  + Nova Pessoa
                </button>
              )}
            </div>
            <PersonForm
              key={selectedPerson?.id ?? 'new'}
              initialData={selectedPerson}
              mode={selectedPerson ? 'edit' : 'create'}
              onSubmit={!selectedPerson ? handleCreatePerson : undefined}
              onChange={selectedPerson ? handleAutosave : undefined}
              saveStatus={selectedPerson ? currentSaveStatus : undefined}
            />
          </div>

          {/* Lista */}
          <PersonList
            persons={persons}
            selectedId={selectedPersonId}
            loading={personsLoading}
            onSelect={handleSelectPerson}
            onDelete={handleDeletePerson}
            saveStatus={saveStatus}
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
            onDownload={completedFiles.length > 0 ? handleDownloadSingle : undefined}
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
              hasCompletedFiles={completedFiles.length > 0 || files.some((f) => f.file)}
              overallProgress={overallProgress}
            />
          </div>

        </div>
      </div>
    </AppLayout>
  )
}
