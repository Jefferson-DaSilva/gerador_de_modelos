import { useEffect, useCallback } from 'react'
import { AppLayout } from '@presentation/layouts/AppLayout'
import { usePersonStore } from '@presentation/stores/usePersonStore'
import { useOdtStore } from '@presentation/stores/useOdtStore'
import { useSettingsStore } from '@presentation/stores/useSettingsStore'
import { PersonForm } from '@presentation/components/persons/PersonForm'
import { PersonList } from '@presentation/components/persons/PersonList'
import { OdtUploadArea } from '@presentation/components/odt/OdtUploadArea'
import { OdtFileList } from '@presentation/components/odt/OdtFileList'
import { toast } from '@presentation/components/ui/Toast'
import { useAutosaveCallback } from '@shared/hooks/useAutosave'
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
    addFiles,
    removeFile,
    clearFiles,
  } = useOdtStore()

  const { defaults, loadDefaults } = useSettingsStore()

  const autosave = useAutosaveCallback<PersonFormData>(
    async (data) => {
      if (!selectedPersonId) return
      const parseResult = PersonFormSchema.safeParse(data)
      if (!parseResult.success) {
        setSaveStatus(selectedPersonId, 'error')
        return
      }
      setSaveStatus(selectedPersonId, 'saving')
      try {
        await updatePerson(selectedPersonId, parseResult.data)
        setSaveStatus(selectedPersonId, 'saved')
      } catch {
        setSaveStatus(selectedPersonId, 'error')
      }
    },
  )

  const { schedule, flush, cancel } = autosave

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
    cancel()
    selectPerson(null)
  }, [cancel, selectPerson])

  const handleCreatePerson = async (data: PersonFormData) => {
    const parsed = PersonFormSchema.parse(data)
    await createPerson(parsed)
    toast('Pessoa cadastrada com sucesso!', 'success')
  }

  const handleAutosave = useCallback(
    (formData: PersonFormData) => {
      if (!selectedPersonId) return
      schedule(formData)
    },
    [selectedPersonId, schedule],
  )

  const flushAndGetPerson = useCallback(async (): Promise<Person | null> => {
    await flush()
    const id = selectedPersonId
    if (!id) return null
    return usePersonStore.getState().persons.find((p) => p.id === id) ?? null
  }, [flush, selectedPersonId])

  const handleDeletePerson = async (id: string) => {
    if (confirm('Tem certeza que deseja remover esta pessoa?')) {
      cancel()
      await deletePerson(id)
      toast('Pessoa removida.', 'info')
    }
  }

  const handleDownloadAll = async () => {
    const person = await flushAndGetPerson()
    const currentFiles = useOdtStore.getState().files
    const tagValueMap = buildTagMap(person, defaults)
    const downloads: { docId: string; fileName: string; status: 'completed'; blob: Blob }[] = []

    for (const fileEntry of currentFiles) {
      try {
        const result = await container.processOdt.execute({
          files: [{ id: fileEntry.id, file: fileEntry.file }],
          tagValueMap,
          concurrency: 1,
        })
        const completed = result.results[0]
        if (completed?.status === 'completed' && completed.blob) {
          downloads.push({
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

    if (downloads.length === 0) {
      toast('Nenhum ficheiro pôde ser gerado.', 'error')
      return
    }

    await container.download.downloadBatch(downloads)
  }

  const handleDownloadSingle = async (fileId: string) => {
    const person = await flushAndGetPerson()

    const fileEntry = useOdtStore.getState().files.find((f) => f.id === fileId)
    if (!fileEntry) return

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

  const currentSaveStatus = selectedPersonId ? (saveStatus[selectedPersonId] ?? 'idle') : 'idle'

  return (
    <AppLayout>
      <div className="flex gap-6">
        {/* Painel Esquerdo - Pessoas */}
        <div className="w-96 flex-shrink-0">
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
            />
          </div>

          <OdtFileList
            files={files}
            onRemove={removeFile}
            onClear={clearFiles}
            onDownload={handleDownloadSingle}
            onDownloadAll={handleDownloadAll}
          />

        </div>
      </div>
    </AppLayout>
  )
}
