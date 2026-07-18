import Dexie, { type Table } from 'dexie'

export interface PersonRecord {
  id: string
  name: string
  nationality: string
  maritalStatus: string
  profession: string
  rg: string
  cpf: string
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

export interface ModelsFolderRecord {
  id: string
  handle: FileSystemDirectoryHandle
  folderName: string
}

export interface ModelsFolderMetaRecord {
  id: string
  activeFolderId: string | null
}

export class AppDatabase extends Dexie {
  persons!: Table<PersonRecord, string>
  defaultValues!: Table<DefaultValuesRecord, string>
  backupMetadata!: Table<BackupMetaRecord, string>
  modelsFolder!: Table<ModelsFolderRecord, string>
  modelsFolderMeta!: Table<ModelsFolderMetaRecord, string>

  constructor() {
    super('gerador_modelos_db')

    this.version(1).stores({
      persons: 'id, name, cpf, createdAt',
      defaultValues: 'id',
      backupMetadata: 'id',
      modelsFolder: 'id',
    })

    this.version(2).stores({
      persons: 'id, name, cpf, createdAt',
      defaultValues: 'id',
      backupMetadata: 'id',
      modelsFolder: 'id',
      modelsFolderMeta: 'id',
    })
  }
}

export const db = new AppDatabase()
