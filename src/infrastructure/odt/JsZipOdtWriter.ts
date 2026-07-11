import type { IOdtWriter } from '@application/ports/IOdtWriter'
import { ODT_CONTENT_PATH } from '@infrastructure/odt/odt.constants'

export class JsZipOdtWriter implements IOdtWriter {
  async buildOdt(originalFile: File, modifiedXml: string): Promise<Blob> {
    const JSZip = (await import('jszip')).default
    const buffer = await originalFile.arrayBuffer()
    const zip = await JSZip.loadAsync(buffer)

    zip.file(ODT_CONTENT_PATH, modifiedXml)

    const blob = await zip.generateAsync({
      type: 'blob',
      compression: 'DEFLATE',
      mimeType: 'application/vnd.oasis.opendocument.text',
    })

    return blob
  }
}
