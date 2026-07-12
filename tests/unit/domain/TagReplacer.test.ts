import { describe, it, expect } from 'vitest'
import { TagReplacer } from '@domain/services/TagReplacer'

describe('TagReplacer', () => {
  describe('extractTags', () => {
    it('should extract all unique tags from XML content', () => {
      const xml = '<text>{{NOME}} e {{CPF}} e {{NOME}}</text>'
      const tags = TagReplacer.extractTags(xml)
      expect(tags).toEqual(['CPF', 'NOME'])
    })

    it('should return empty array when no tags found', () => {
      const xml = '<text>Sem tags aqui</text>'
      const tags = TagReplacer.extractTags(xml)
      expect(tags).toEqual([])
    })

    it('should handle tags case-insensitively', () => {
      const xml = '<text>{{Nome}} e {{nome}} e {{NOME}}</text>'
      const tags = TagReplacer.extractTags(xml)
      expect(tags).toEqual(['NOME'])
    })

    it('should handle tags with accents and special chars', () => {
      const xml = '<text>{{ENDEREÇO}} e {{PROFISSÃO}} e {{E-MAIL}}</text>'
      const tags = TagReplacer.extractTags(xml)
      expect(tags).toContain('ENDEREÇO')
      expect(tags).toContain('PROFISSÃO')
      expect(tags).toContain('E-MAIL')
    })

    it('should handle tags with spaces', () => {
      const xml = '<text>{{ESTADO CIVIL}}</text>'
      const tags = TagReplacer.extractTags(xml)
      expect(tags).toContain('ESTADO CIVIL')
    })
  })

  describe('replace', () => {
    it('should replace all matching tags', () => {
      const xml = '<text>{{NOME}}, CPF: {{CPF}}</text>'
      const map = { NOME: 'João', CPF: '123.456.789-00' }
      const { replaced, count } = TagReplacer.replace(xml, map)
      expect(replaced).toBe('<text>João, CPF: 123.456.789-00</text>')
      expect(count).toBe(2)
    })

    it('should escape XML special characters in values', () => {
      const xml = '<text>{{NOME}}</text>'
      const map = { NOME: 'João & Maria "Ltda" <teste>' }
      const { replaced } = TagReplacer.replace(xml, map)
      expect(replaced).toContain('&amp;')
      expect(replaced).toContain('&quot;')
      expect(replaced).toContain('&lt;')
      expect(replaced).toContain('&gt;')
    })

    it('should leave unmatched tags unchanged', () => {
      const xml = '<text>{{NOME}} e {{DESCONHECIDO}}</text>'
      const map = { NOME: 'João' }
      const { replaced } = TagReplacer.replace(xml, map)
      expect(replaced).toBe('<text>João e {{DESCONHECIDO}}</text>')
    })

    it('should handle case-insensitive tag matching', () => {
      const xml = '<text>{{nome}} e {{Nome}} e {{NOME}}</text>'
      const map = { nome: 'João' }
      const { replaced, count } = TagReplacer.replace(xml, map)
      expect(replaced).toBe('<text>João e João e João</text>')
      expect(count).toBe(3)
    })

    it('should handle accent-insensitive matching', () => {
      const xml = '<text>{{PROFISSAO}} e {{PROFISSÃO}}</text>'
      const map = { PROFISSAO: 'Engenheiro' }
      const { replaced } = TagReplacer.replace(xml, map)
      expect(replaced).toBe('<text>Engenheiro e Engenheiro</text>')
    })
  })

  describe('validateAllTagsReplaced', () => {
    it('should return unmatched tags', () => {
      const xml = '<text>{{NOME}} e {{CPF}} e {{ENDERECO}}</text>'
      const map = { NOME: 'João' }
      const unmatched = TagReplacer.validateAllTagsReplaced(xml, map)
      expect(unmatched).toEqual(['CPF', 'ENDERECO'])
    })

    it('should return empty array when all tags matched', () => {
      const xml = '<text>{{NOME}}</text>'
      const map = { NOME: 'João' }
      const unmatched = TagReplacer.validateAllTagsReplaced(xml, map)
      expect(unmatched).toEqual([])
    })
  })
})
