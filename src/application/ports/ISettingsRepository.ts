import type { DefaultValues } from '@domain/schemas/DefaultValuesSchema'

export interface ISettingsRepository {
  getDefaultValues(): Promise<DefaultValues>
  saveDefaultValues(values: DefaultValues): Promise<void>
  getLastBackupAt(): Promise<number | null>
  setLastBackupAt(timestamp: number): Promise<void>
  getLastRestoreAt(): Promise<number | null>
  setLastRestoreAt(timestamp: number): Promise<void>
  getSchemaVersion(): Promise<number>
  setSchemaVersion(version: number): Promise<void>
}
