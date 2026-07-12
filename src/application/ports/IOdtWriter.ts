export interface IOdtWriter {
  buildOdt(originalFile: File, modifiedXml: string): Promise<Blob>
}
