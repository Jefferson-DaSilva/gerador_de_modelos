export interface OdtDocument {
  id: string
  fileName: string
  size: number
  file: File
  tags: string[]
  status: OdtStatus
  blob?: Blob
  error?: string
}

export type OdtStatus =
  | 'pending'
  | 'queued'
  | 'processing'
  | 'completed'
  | 'failed'
  | 'cancelled'

export interface OdtProgress {
  docId: string
  fileName: string
  percent: number
  status: OdtStatus
}

export interface OdtResult {
  docId: string
  fileName: string
  blob: Blob
  replacedTags: number
}
