import type { IOdtReader } from '@application/ports/IOdtReader'
import { TagReplacer } from '@domain/services/TagReplacer'
import { ODT_CONTENT_PATH } from '@infrastructure/odt/odt.constants'

export class JsZipOdtReader implements IOdtReader {
  async readContentXml(file: File): Promise<string> {
    const JSZip = (await import('jszip')).default
    const buffer = await file.arrayBuffer()
    const zip = await JSZip.loadAsync(buffer)

    const contentFile = zip.file(ODT_CONTENT_PATH)
    if (!contentFile) {
      throw new Error(`Ficheiro ODT inválido: ${ODT_CONTENT_PATH} não encontrado`)
    }

    const content = await contentFile.async('string')
    return content
  }

  extractTags(xmlContent: string): string[] {
    return TagReplacer.extractTags(xmlContent)
  }
}
