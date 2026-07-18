import { create } from 'zustand'

export interface OdtFile {
  id: string
  file: File
  fileName: string
  size: number
}

interface OdtStore {
  files: OdtFile[]
  selectedIds: Set<string>
  setFiles: (files: File[]) => void
  addFiles: (files: File[]) => void
  removeFile: (id: string) => void
  clearFiles: () => void
  toggleSelected: (id: string) => void
  selectAll: () => void
  clearSelection: () => void
}

export const useOdtStore = create<OdtStore>((set) => ({
  files: [],
  selectedIds: new Set(),

  setFiles: (files) => {
    const odtFiles: OdtFile[] = files.map((file, index) => ({
      id: `${Date.now()}-${index}-${file.name}`,
      file,
      fileName: file.name,
      size: file.size,
    }))
    const allIds = new Set(odtFiles.map((f) => f.id))
    set({ files: odtFiles, selectedIds: allIds })
  },

  addFiles: (files) => {
    const newFiles: OdtFile[] = files.map((file, index) => ({
      id: `${Date.now()}-${index}-${file.name}`,
      file,
      fileName: file.name,
      size: file.size,
    }))
    set((state) => {
      const newIds = new Set(state.selectedIds)
      for (const f of newFiles) {
        newIds.add(f.id)
      }
      return { files: [...state.files, ...newFiles], selectedIds: newIds }
    })
  },

  removeFile: (id) => {
    set((state) => {
      const newIds = new Set(state.selectedIds)
      newIds.delete(id)
      return {
        files: state.files.filter((f) => f.id !== id),
        selectedIds: newIds,
      }
    })
  },

  clearFiles: () => set({ files: [], selectedIds: new Set() }),

  toggleSelected: (id) => {
    set((state) => {
      const newIds = new Set(state.selectedIds)
      if (newIds.has(id)) {
        newIds.delete(id)
      } else {
        newIds.add(id)
      }
      return { selectedIds: newIds }
    })
  },

  selectAll: () => {
    set((state) => {
      const allIds = new Set(state.files.map((f) => f.id))
      return { selectedIds: allIds }
    })
  },

  clearSelection: () => set({ selectedIds: new Set() }),
}))
