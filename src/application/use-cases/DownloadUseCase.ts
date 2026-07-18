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

  async downloadBatch(results: ProcessOdtFileResult[]): Promise<void> {
    const succeeded = results
      .filter((r) => r.status === 'completed' && r.blob != null)
      .map((r) => ({ fileName: r.fileName, blob: r.blob! }))
    if (succeeded.length === 0) return

    for (const item of succeeded) {
      this.downloadBlob(item.blob, item.fileName)
      await new Promise((resolve) => setTimeout(resolve, 300))
    }
  }

  downloadJson(json: string, fileName: string): void {
    const blob = new Blob([json], { type: 'application/json' })
    this.downloadBlob(blob, fileName)
  }
}
