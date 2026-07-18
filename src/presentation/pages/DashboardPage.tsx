import { useEffect, useCallback, useState } from 'react'
import { usePersonStore } from '@presentation/stores/usePersonStore'
import { useOdtStore } from '@presentation/stores/useOdtStore'
import { useSettingsStore } from '@presentation/stores/useSettingsStore'
import { useModelsFolderStore } from '@presentation/stores/useModelsFolderStore'
import { PersonForm } from '@presentation/components/persons/PersonForm'
import { PersonsDrawer } from '@presentation/components/persons/PersonsDrawer'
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
    selectedIds,
    setFiles,
    removeFile,
    clearFiles,
    toggleSelected,
    selectAll,
    clearSelection,
  } = useOdtStore()

  const { defaults, loadDefaults } = useSettingsStore()
  const { folders, activeFolderId, loadOdtFiles, restoreFolders, setActiveFolder } = useModelsFolderStore()

  const [drawerOpen, setDrawerOpen] = useState(false)

  const activeFolderName = folders.find((f) => f.id === activeFolderId)?.folderName ?? null

  const loadFolderFiles = useCallback(async () => {
    const odtFiles = await loadOdtFiles()
    setFiles(odtFiles)
  }, [loadOdtFiles, setFiles])

  const handleFolderChange = useCallback(async (folderId: string) => {
    await setActiveFolder(folderId)
    const odtFiles = await loadOdtFiles(folderId)
    setFiles(odtFiles)
  }, [setActiveFolder, loadOdtFiles, setFiles])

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
    let cancelled = false
    loadPersons()
    loadDefaults()
    restoreFolders().then(async () => {
      if (cancelled) return
      const odtFiles = await loadOdtFiles()
      setFiles(odtFiles)
    })
    return () => { cancelled = true }
  }, [loadPersons, loadDefaults, restoreFolders, loadOdtFiles, setFiles])

  const selectedPerson = persons.find((p) => p.id === selectedPersonId) ?? null

  const handleDrawerSelect = useCallback(
    (id: string) => {
      selectPerson(id)
      setDrawerOpen(false)
    },
    [selectPerson],
  )

  const handleNewPerson = useCallback(() => {
    cancel()
    selectPerson(null)
  }, [cancel, selectPerson])

  const handleCreatePerson = async (data: PersonFormData) => {
    const parsed = PersonFormSchema.parse(data)
    const person = await createPerson(parsed)
    selectPerson(person.id)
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
    const state = useOdtStore.getState()
    const currentSelected = state.selectedIds
    if (currentSelected.size === 0) return

    const person = await flushAndGetPerson()
    const currentFiles = state.files
    const selectedFiles = currentFiles.filter((f) => currentSelected.has(f.id))
    const tagValueMap = buildTagMap(person, defaults)
    const downloads: { docId: string; fileName: string; status: 'completed'; blob: Blob }[] = []

    for (const fileEntry of selectedFiles) {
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

  const handleToggleSelectAll = useCallback(() => {
    const state = useOdtStore.getState()
    if (state.selectedIds.size === state.files.length) {
      clearSelection()
    } else {
      selectAll()
    }
  }, [clearSelection, selectAll])

  const currentSaveStatus = selectedPersonId ? (saveStatus[selectedPersonId] ?? 'idle') : 'idle'

  return (
    <div className="flex min-h-0 flex-1 gap-6 py-4">
      {/* Painel Esquerdo - Pessoas */}
      <div className="flex w-80 flex-shrink-0 flex-col gap-3 xl:w-96">
        <div className="flex flex-shrink-0 items-center justify-between">
          <h2 className="text-base font-semibold text-gray-900">Pessoas</h2>
          <div className="flex items-center gap-3">
          {selectedPerson && (
            <button
              onClick={handleNewPerson}
              className="text-xs text-blue-600 hover:text-blue-800"
              type="button"
            >
              + Nova Pessoa
            </button>
          )}
          <button
            onClick={() => setDrawerOpen(true)}
            type="button"
            disabled={persons.length === 0}
            className="text-xs text-blue-600 hover:text-blue-800 disabled:opacity-40 disabled:hover:text-blue-600"
          >
            Ver Cadastradas ({persons.length})
          </button>
        </div>
        </div>

        {/* Formulário */}
        <div className="flex-shrink-0 rounded-lg border border-gray-200 bg-white p-3">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="truncate text-sm font-medium text-gray-700">
              {selectedPerson ? `Editar: ${selectedPerson.name}` : 'Nova Pessoa'}
            </h3>
          </div>
          <PersonForm
            key={selectedPerson?.id ?? 'new'}
            initialData={selectedPerson}
            defaultValues={selectedPerson ? undefined : defaults}
            mode={selectedPerson ? 'edit' : 'create'}
            onSubmit={!selectedPerson ? handleCreatePerson : undefined}
            onChange={selectedPerson ? handleAutosave : undefined}
            saveStatus={selectedPerson ? currentSaveStatus : undefined}
          />
        </div>
      </div>

      {/* Painel Central - Modelos ODT */}
      <div className="flex min-h-0 flex-1 flex-col gap-3">
        <div className="flex flex-shrink-0 items-center justify-between">
          <h2 className="text-base font-semibold text-gray-900">Modelos ODT</h2>
          {selectedPerson && (
            <p className="text-sm text-blue-700">
              Pessoa selecionada: <strong>{selectedPerson.name}</strong>
            </p>
          )}
        </div>

        {!activeFolderName ? (
          <div className="flex min-h-0 flex-1 items-center justify-center rounded-lg border border-dashed border-gray-300 bg-white p-8 text-center">
            <div>
              <p className="text-sm text-gray-600">
                Nenhuma pasta de modelos configurada.
              </p>
              <p className="mt-1 text-xs text-gray-400">
                Use a aba <span className="font-medium">Configurações</span> para selecionar uma pasta com modelos .odt.
              </p>
            </div>
          </div>
        ) : (
          <>
            <div className="flex flex-shrink-0 items-center justify-between">
              <div className="flex items-center gap-3">
                <p className="text-sm text-gray-600">
                  Pasta: <span className="font-medium">{activeFolderName}</span>
                </p>
                {folders.length > 1 && (
                  <select
                    value={activeFolderId ?? ''}
                    onChange={(e) => handleFolderChange(e.target.value)}
                    className="rounded-md border border-gray-300 bg-white px-2 py-1 text-xs text-gray-700 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  >
                    {folders.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.folderName}
                      </option>
                    ))}
                  </select>
                )}
              </div>
              <button
                type="button"
                onClick={loadFolderFiles}
                className="flex items-center gap-1 rounded-md px-2 py-1 text-xs text-gray-600 hover:bg-gray-100"
              >
                <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Atualizar
              </button>
            </div>
            <div className="flex min-h-0 flex-1 flex-col rounded-lg border border-gray-200 bg-white p-3">
              <OdtFileList
                files={files}
                selectedIds={selectedIds}
                onToggleSelect={toggleSelected}
                onToggleSelectAll={handleToggleSelectAll}
                onRemove={removeFile}
                onClear={clearFiles}
                onDownload={handleDownloadSingle}
                onDownloadAll={handleDownloadAll}
                pageSize={8}
              />
            </div>
          </>
        )}
      </div>

      <PersonsDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        persons={persons}
        selectedId={selectedPersonId}
        loading={personsLoading}
        onSelect={handleDrawerSelect}
        onDelete={handleDeletePerson}
        saveStatus={saveStatus}
      />
    </div>
  )
}
