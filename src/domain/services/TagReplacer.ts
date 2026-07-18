import { escapeXml } from '@shared/utils/format'

const TAG_REGEX = /\{\{([A-Z_À-ÚÂ-ÛÃ-ÕÇ \-]+)\}\}/gi

function normalizeAccents(str: string): string {
  return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
}

export class TagReplacer {
  static extractTags(xmlContent: string): string[] {
    const unique = new Set<string>()
    const matches = xmlContent.matchAll(TAG_REGEX)
    for (const match of matches) {
      unique.add(match[1].trim().toUpperCase())
    }
    return Array.from(unique).sort()
  }

  static replace(
    xmlContent: string,
    tagValueMap: Record<string, string>,
  ): { replaced: string; count: number } {
    let count = 0
    const upperMap: Record<string, string> = {}
    for (const [key, value] of Object.entries(tagValueMap)) {
      const normalized = normalizeAccents(key.toUpperCase())
      upperMap[normalized] = escapeXml(value)
    }

    const replaced = xmlContent.replace(TAG_REGEX, (match, tagName: string) => {
      const upperTag = normalizeAccents(tagName.trim().toUpperCase())
      const replacement = upperMap[upperTag]
      if (replacement !== undefined) {
        count++
        return replacement
      }
      return match
    })

    return { replaced, count }
  }

  static validateAllTagsReplaced(
    xmlContent: string,
    tagValueMap: Record<string, string>,
  ): string[] {
    const upperMap: Record<string, string> = {}
    for (const [key, value] of Object.entries(tagValueMap)) {
      const normalized = normalizeAccents(key.toUpperCase())
      upperMap[normalized] = value
    }

    const existingTags = TagReplacer.extractTags(xmlContent)
    return existingTags.filter((tag) => {
      const normalized = normalizeAccents(tag)
      return !(normalized in upperMap)
    })
  }
}
