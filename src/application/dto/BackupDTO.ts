import type { BackupPayload } from '@domain/schemas/BackupPayloadSchema'

export interface BackupDTO {
  payload: BackupPayload
  json: string
  fileName: string
}
