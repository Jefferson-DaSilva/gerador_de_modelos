import '@testing-library/jest-dom'
import 'fake-indexeddb/auto'

const hasArrayBuffer = typeof Blob !== 'undefined' && typeof Blob.prototype.arrayBuffer === 'function'

if (!hasArrayBuffer) {
  Blob.prototype.arrayBuffer = function (): Promise<ArrayBuffer> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result as ArrayBuffer)
      reader.onerror = () => reject(new Error('Failed to read Blob'))
      reader.readAsArrayBuffer(this)
    })
  }
}
