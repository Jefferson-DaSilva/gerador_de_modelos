import type { ProcessOdtFileResult } from '@application/dto/ProcessOdtDTO'

export class DownloadUseCase {
  downloadBlob(blob: Blob, fileName: string): void {
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = fileName
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    setTimeout(() => URL.revokeObjectURL(url), 5000)
  }

  downloadBatch(results: ProcessOdtFileResult[]): void {
    const succeeded = results
      .filter((r) => r.status === 'completed' && r.blob != null)
      .map((r) => ({ fileName: r.fileName, blob: r.blob! }))
    if (succeeded.length === 0) return

    if (succeeded.length === 1) {
      this.downloadBlob(succeeded[0].blob, succeeded[0].fileName)
      return
    }

    this.downloadBlobsBatch(succeeded)
  }

  private async downloadBlobsBatch(
    items: { fileName: string; blob: Blob }[],
  ): Promise<void> {
    const JSZip = (await import('jszip')).default
    const zip = new JSZip()

    const nameCount = new Map<string, number>()
    for (const { fileName, blob } of items) {
      let uniqueName = fileName
      const count = nameCount.get(fileName) || 0
      nameCount.set(fileName, count + 1)
      if (count > 0) {
        const dotIndex = fileName.lastIndexOf('.')
        const base = dotIndex > 0 ? fileName.slice(0, dotIndex) : fileName
        const ext = dotIndex > 0 ? fileName.slice(dotIndex) : ''
        uniqueName = `${base} (${count})${ext}`
      }
      zip.file(uniqueName, blob)
    }

    const zipBlob = await zip.generateAsync({ type: 'blob' })
    this.downloadBlob(zipBlob, 'modelos-processados.zip')
  }

  downloadJson(json: string, fileName: string): void {
    const blob = new Blob([json], { type: 'application/json' })
    this.downloadBlob(blob, fileName)
  }
}
