export interface IOdtWriter {
  buildOdt(originalBuffer: ArrayBuffer, modifiedXml: string): Promise<Blob>
}
