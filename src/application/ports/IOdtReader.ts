export interface IOdtReader {
  readContentXml(buffer: ArrayBuffer): Promise<string>
  extractTags(xmlContent: string): string[]
}
