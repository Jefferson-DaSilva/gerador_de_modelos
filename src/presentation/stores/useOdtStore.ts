import { create } from 'zustand'
import { container } from '@di/container'

export type FileStatus = 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled'

interface OdtFile {
  id: string
  file: File
  fileName: string
  size: number
  status: FileStatus
  percent: number
  blob?: Blob
  error?: string
  replacedTags?: number
}

interface OdtStore {
  files: OdtFile[]
  isProcessing: boolean
  cancelToken: AbortController | null

  addFiles: (files: File[]) => void
  removeFile: (id: string) => void
  clearFiles: () => void
  processFiles: (tagValueMap: Record<string, string>) => Promise<void>
  cancelProcessing: () => void
  resetResults: () => void
}

export const useOdtStore = create<OdtStore>((set, get) => ({
  files: [],
  isProcessing: false,
  cancelToken: null,

  addFiles: (files) => {
    const newFiles: OdtFile[] = files.map((file, index) => ({
      id: `${Date.now()}-${index}-${file.name}`,
      file,
      fileName: file.name,
      size: file.size,
      status: 'pending',
      percent: 0,
    }))
    set((state) => ({ files: [...state.files, ...newFiles] }))
  },

  removeFile: (id) => {
    set((state) => ({ files: state.files.filter((f) => f.id !== id) }))
  },

  clearFiles: () => set({ files: [] }),

  processFiles: async (tagValueMap) => {
    const { files } = get()
    if (files.length === 0) return

    const controller = new AbortController()
    set({ isProcessing: true, cancelToken: controller })

    const pendingFiles = files.filter((f) => f.status === 'pending')

    try {
      const result = await container.processOdt.execute({
        files: pendingFiles.map((f) => ({ id: f.id, file: f.file })),
        tagValueMap,
        onProgress: (progress) => {
          set((state) => ({
            files: state.files.map((f) =>
              f.id === progress.docId
                ? { ...f, status: progress.status as FileStatus, percent: progress.percent }
                : f,
            ),
          }))
        },
        signal: controller.signal,
      })

      set((state) => ({
        files: state.files.map((f): OdtFile => {
          const match = result.results.find((r) => r.docId === f.id)
          if (match) {
            return {
              ...f,
              status: match.status as FileStatus,
              percent: 100,
              blob: match.blob,
              error: match.error,
              replacedTags: match.replacedTags,
            }
          }
          return f
        }),
        isProcessing: false,
        cancelToken: null,
      }))
    } catch (err) {
      console.error('[OdtStore] Erro no processamento:', err)
      set({
        isProcessing: false,
        cancelToken: null,
      })
      throw err
    }
  },

  cancelProcessing: () => {
    const { cancelToken, files } = get()
    cancelToken?.abort()
    set({
      isProcessing: false,
      cancelToken: null,
      files: files.map((f) =>
        f.status === 'pending' ? { ...f, status: 'cancelled' as const, percent: 0 } : f,
      ),
    })
  },

  resetResults: () => {
    set((state) => ({
      files: state.files.map((f): OdtFile => ({ ...f, status: 'pending', percent: 0, blob: undefined, error: undefined, replacedTags: undefined })),
    }))
  },
}))
