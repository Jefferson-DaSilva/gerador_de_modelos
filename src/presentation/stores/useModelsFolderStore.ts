import { create } from 'zustand'
import { db } from '@infrastructure/database/db'

const FOLDER_META_ID = 'singleton-meta'

interface ModelsFolderState {
  folders: { id: string; folderName: string }[]
  activeFolderId: string | null
  loading: boolean

  hasFolder: () => Promise<boolean>
  addFolder: () => Promise<void>
  removeFolder: (id: string) => Promise<void>
  setActiveFolder: (id: string) => Promise<void>
  loadOdtFiles: (id?: string) => Promise<File[]>
  clearFolder: (id: string) => Promise<void>
  restoreFolders: () => Promise<void>
}

async function readOdtFiles(handle: FileSystemDirectoryHandle): Promise<File[]> {
  const files: File[] = []
  for await (const [name, fileHandle] of (handle as any).entries()) {
    if (fileHandle.kind === 'file' && name.toLowerCase().endsWith('.odt')) {
      const file = await (fileHandle as FileSystemFileHandle).getFile()
      files.push(file)
    }
  }
  return files.sort((a, b) => a.name.localeCompare(b.name))
}

async function getActiveFolderId(): Promise<string | null> {
  try {
    const meta = await db.modelsFolderMeta.get(FOLDER_META_ID)
    return meta?.activeFolderId ?? null
  } catch {
    return null
  }
}

async function setActiveFolderId(id: string | null): Promise<void> {
  await db.modelsFolderMeta.put({ id: FOLDER_META_ID, activeFolderId: id })
}

export const useModelsFolderStore = create<ModelsFolderState>((set, get) => ({
  folders: [],
  activeFolderId: null,
  loading: false,

  hasFolder: async () => {
    const count = await db.modelsFolder.count()
    return count > 0
  },

  addFolder: async () => {
    try {
      const handle = await window.showDirectoryPicker()
      const permission =
        (await handle.queryPermission({ mode: 'read' })) === 'granted' ||
        (await handle.requestPermission({ mode: 'read' })) === 'granted'
      if (!permission) return

      const id = crypto.randomUUID()
      await db.modelsFolder.put({
        id,
        handle,
        folderName: handle.name,
      })
      await setActiveFolderId(id)

      set((state) => ({
        folders: [...state.folders, { id, folderName: handle.name }],
        activeFolderId: id,
      }))
    } catch {
      // user cancelled or API not supported
    }
  },

  removeFolder: async (id: string) => {
    await db.modelsFolder.delete(id)

    set((state) => {
      const newFolders = state.folders.filter((f) => f.id !== id)
      let newActiveId = state.activeFolderId
      if (state.activeFolderId === id) {
        newActiveId = newFolders.length > 0 ? newFolders[0].id : null
      }
      setActiveFolderId(newActiveId)
      return { folders: newFolders, activeFolderId: newActiveId }
    })
  },

  setActiveFolder: async (id: string) => {
    await setActiveFolderId(id)
    set({ activeFolderId: id })
  },

  loadOdtFiles: async (id?: string) => {
    const folderId = id ?? get().activeFolderId
    if (!folderId) return []

    set({ loading: true })
    try {
      const record = await db.modelsFolder.get(folderId)
      if (!record) {
        set({ loading: false })
        return []
      }
      const permission =
        (await record.handle.queryPermission({ mode: 'read' })) === 'granted' ||
        (await record.handle.requestPermission({ mode: 'read' })) === 'granted'
      if (!permission) {
        set({ loading: false })
        return []
      }
      const files = await readOdtFiles(record.handle)
      set({ loading: false })
      return files
    } catch {
      set({ loading: false })
      return []
    }
  },

  clearFolder: async (id: string) => {
    await db.modelsFolder.delete(id)
    set((state) => {
      const newFolders = state.folders.filter((f) => f.id !== id)
      let newActiveId = state.activeFolderId
      if (state.activeFolderId === id) {
        newActiveId = newFolders.length > 0 ? newFolders[0].id : null
      }
      setActiveFolderId(newActiveId)
      return { folders: newFolders, activeFolderId: newActiveId }
    })
  },

  restoreFolders: async () => {
    try {
      const records = await db.modelsFolder.toArray()
      const folders = records.map((r) => ({ id: r.id, folderName: r.folderName }))
      const activeId = await getActiveFolderId()
      const validActiveId = activeId && folders.some((f) => f.id === activeId) ? activeId : folders.length > 0 ? folders[0].id : null
      if (validActiveId !== activeId) {
        await setActiveFolderId(validActiveId)
      }
      set({ folders, activeFolderId: validActiveId })
    } catch {
      // db not available
    }
  },
}))
