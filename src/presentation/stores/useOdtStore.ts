import { create } from 'zustand'

interface OdtFile {
  id: string
  file: File
  fileName: string
  size: number
}

interface OdtStore {
  files: OdtFile[]
  addFiles: (files: File[]) => void
  removeFile: (id: string) => void
  clearFiles: () => void
}

export const useOdtStore = create<OdtStore>((set) => ({
  files: [],

  addFiles: (files) => {
    const newFiles: OdtFile[] = files.map((file, index) => ({
      id: `${Date.now()}-${index}-${file.name}`,
      file,
      fileName: file.name,
      size: file.size,
    }))
    set((state) => ({ files: [...state.files, ...newFiles] }))
  },

  removeFile: (id) => {
    set((state) => ({ files: state.files.filter((f) => f.id !== id) }))
  },

  clearFiles: () => set({ files: [] }),
}))
