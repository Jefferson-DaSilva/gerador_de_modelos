export interface IOdtReader {
  readContentXml(file: File): Promise<string>
  extractTags(xmlContent: string): string[]
}
