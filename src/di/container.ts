import { DexiePersonRepository } from '@infrastructure/repositories/DexiePersonRepository'
import { DexieSettingsRepository } from '@infrastructure/repositories/DexieSettingsRepository'
import { JsZipOdtReader } from '@infrastructure/odt/JsZipOdtReader'
import { JsZipOdtWriter } from '@infrastructure/odt/JsZipOdtWriter'
import { ManagePersonUseCase } from '@application/use-cases/ManagePersonUseCase'
import { ManageDefaultsUseCase } from '@application/use-cases/ManageDefaultsUseCase'
import { ProcessOdtUseCase } from '@application/use-cases/ProcessOdtUseCase'
import { BackupUseCase } from '@application/use-cases/BackupUseCase'
import { DownloadUseCase } from '@application/use-cases/DownloadUseCase'

const personRepo = new DexiePersonRepository()
const settingsRepo = new DexieSettingsRepository()
const odtReader = new JsZipOdtReader()
const odtWriter = new JsZipOdtWriter()

export const container = {
  personRepo,
  settingsRepo,
  odtReader,
  odtWriter,

  managePerson: new ManagePersonUseCase(personRepo),
  manageDefaults: new ManageDefaultsUseCase(settingsRepo),
  processOdt: new ProcessOdtUseCase(odtReader, odtWriter),
  backup: new BackupUseCase(personRepo, settingsRepo),
  download: new DownloadUseCase(),
}
