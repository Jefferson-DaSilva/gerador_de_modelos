import type { OdtStatus } from '@domain/entities/OdtDocument'

export interface ProcessOdtFileInput {
  id: string
  file: File
}

export interface ProcessOdtInput {
  files: ProcessOdtFileInput[]
  tagValueMap: Record<string, string>
  onProgress?: (progress: ProcessProgress) => void
  signal?: AbortSignal
  concurrency?: number
}

export interface ProcessProgress {
  docId: string
  fileName: string
  percent: number
  status: OdtStatus
}

export interface ProcessOdtOutput {
  results: ProcessOdtFileResult[]
  summary: {
    total: number
    succeeded: number
    failed: number
    cancelled: number
  }
}

export interface ProcessOdtFileResult {
  docId: string
  fileName: string
  status: OdtStatus
  blob?: Blob
  error?: string
  replacedTags?: number
  unmatchedTags?: string[]
}
