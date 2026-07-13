import Dexie, { type Table } from 'dexie'

export interface PersonRecord {
  id: string
  name: string
  nationality: string
  maritalStatus: string
  profession: string
  rg: string
  cpf: string
  email: string
  address: string
  date: string
  createdAt: number
  updatedAt: number
}

export interface DefaultValuesRecord {
  id: string
  name: string
  nationality: string
  maritalStatus: string
  profession: string
  rg: string
  cpf: string
  email: string
  address: string
  date: string
}

export interface BackupMetaRecord {
  id: string
  lastBackupAt: number | null
  lastRestoreAt: number | null
  schemaVersion: number
  recordCounts: { persons: number; defaultValues: number }
}

export class AppDatabase extends Dexie {
  persons!: Table<PersonRecord, string>
  defaultValues!: Table<DefaultValuesRecord, string>
  backupMetadata!: Table<BackupMetaRecord, string>

  constructor() {
    super('gerador_modelos_db')

    this.version(1).stores({
      persons: 'id, name, cpf, email, createdAt',
      defaultValues: 'id',
      backupMetadata: 'id',
    })
  }
}

export const db = new AppDatabase()
