import type { IOdtReader } from '@application/ports/IOdtReader'
import { TagReplacer } from '@domain/services/TagReplacer'
import { ODT_CONTENT_PATH } from '@infrastructure/odt/odt.constants'

const MAX_XML_SIZE = 50 * 1024 * 1024

export class JsZipOdtReader implements IOdtReader {
  async readContentXml(buffer: ArrayBuffer): Promise<string> {
    const JSZip = (await import('jszip')).default
    const zip = await JSZip.loadAsync(buffer)

    const contentFile = zip.file(ODT_CONTENT_PATH)
    if (!contentFile) {
      throw new Error(`Ficheiro ODT inválido: ${ODT_CONTENT_PATH} não encontrado`)
    }

    const content = await contentFile.async('string')
    if (content.length > MAX_XML_SIZE) {
      throw new Error(
        `Ficheiro ODT excede o tamanho máximo permitido de ${MAX_XML_SIZE / 1024 / 1024}MB`,
      )
    }
    return content
  }

  extractTags(xmlContent: string): string[] {
    return TagReplacer.extractTags(xmlContent)
  }
}
