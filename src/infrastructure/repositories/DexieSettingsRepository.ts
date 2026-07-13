import type { ISettingsRepository } from '@application/ports/ISettingsRepository'
import type { DefaultValues } from '@domain/schemas/DefaultValuesSchema'
import { db } from '@infrastructure/database/db'
import { wrapIndexedDbError } from '@shared/utils/indexeddb-error'

const DEFAULT_SETTINGS_ID = 'singleton-defaults'
const META_ID = 'singleton-meta'

export class DexieSettingsRepository implements ISettingsRepository {
  async getDefaultValues(): Promise<DefaultValues> {
    try {
      const record = await db.defaultValues.get(DEFAULT_SETTINGS_ID)
      if (!record) {
        const defaults: DefaultValues = {
          name: '',
          nationality: '',
          maritalStatus: '',
          profession: '',
          rg: '',
          cpf: '',
          email: '',
          address: '',
          date: '',
        }
        await db.defaultValues.put({ id: DEFAULT_SETTINGS_ID, ...defaults })
        return defaults
      }
      return {
        name: record.name,
        nationality: record.nationality,
        maritalStatus: record.maritalStatus,
        profession: record.profession,
        rg: record.rg,
        cpf: record.cpf,
        email: record.email,
        address: record.address,
        date: record.date,
      }
    } catch (err) {
      throw wrapIndexedDbError(err, 'DexieSettingsRepository.getDefaultValues')
    }
  }

  async saveDefaultValues(values: DefaultValues): Promise<void> {
    try {
      await db.defaultValues.put({ id: DEFAULT_SETTINGS_ID, ...values })
    } catch (err) {
      throw wrapIndexedDbError(err, 'DexieSettingsRepository.saveDefaultValues')
    }
  }

  async getLastBackupAt(): Promise<number | null> {
    try {
      const meta = await db.backupMetadata.get(META_ID)
      return meta?.lastBackupAt ?? null
    } catch (err) {
      throw wrapIndexedDbError(err, 'DexieSettingsRepository.getLastBackupAt')
    }
  }

  async setLastBackupAt(timestamp: number): Promise<void> {
    try {
      const existing = await db.backupMetadata.get(META_ID) || {
        id: META_ID,
        lastBackupAt: null as number | null,
        lastRestoreAt: null as number | null,
        schemaVersion: 1,
        recordCounts: { persons: 0, defaultValues: 1 },
      }
      existing.lastBackupAt = timestamp
      await db.backupMetadata.put(existing)
    } catch (err) {
      throw wrapIndexedDbError(err, 'DexieSettingsRepository.setLastBackupAt')
    }
  }

  async getLastRestoreAt(): Promise<number | null> {
    try {
      const meta = await db.backupMetadata.get(META_ID)
      return meta?.lastRestoreAt ?? null
    } catch (err) {
      throw wrapIndexedDbError(err, 'DexieSettingsRepository.getLastRestoreAt')
    }
  }

  async setLastRestoreAt(timestamp: number): Promise<void> {
    try {
      const existing = await db.backupMetadata.get(META_ID) || {
        id: META_ID,
        lastBackupAt: null as number | null,
        lastRestoreAt: null as number | null,
        schemaVersion: 1,
        recordCounts: { persons: 0, defaultValues: 1 },
      }
      existing.lastRestoreAt = timestamp
      await db.backupMetadata.put(existing)
    } catch (err) {
      throw wrapIndexedDbError(err, 'DexieSettingsRepository.setLastRestoreAt')
    }
  }

  async getSchemaVersion(): Promise<number> {
    try {
      const meta = await db.backupMetadata.get(META_ID)
      return meta?.schemaVersion ?? 1
    } catch (err) {
      throw wrapIndexedDbError(err, 'DexieSettingsRepository.getSchemaVersion')
    }
  }

  async setSchemaVersion(version: number): Promise<void> {
    try {
      const existing = await db.backupMetadata.get(META_ID) || {
        id: META_ID,
        lastBackupAt: null as number | null,
        lastRestoreAt: null as number | null,
        schemaVersion: 1,
        recordCounts: { persons: 0, defaultValues: 1 },
      }
      existing.schemaVersion = version
      await db.backupMetadata.put(existing)
    } catch (err) {
      throw wrapIndexedDbError(err, 'DexieSettingsRepository.setSchemaVersion')
    }
  }
}
