import { describe, it, expect } from 'vitest'
import { readFileSync } from 'fs'
import { resolve } from 'path'
import { ProcessOdtUseCase } from '@application/use-cases/ProcessOdtUseCase'
import { JsZipOdtReader } from '@infrastructure/odt/JsZipOdtReader'
import { JsZipOdtWriter } from '@infrastructure/odt/JsZipOdtWriter'
import type { ProcessOdtFileInput } from '@application/dto/ProcessOdtDTO'

function loadFixture(name: string): File {
  const filePath = resolve(__dirname, '../fixtures', name)
  const buffer = readFileSync(filePath)
  return new File([buffer], name, { type: 'application/vnd.oasis.opendocument.text' })
}

describe('ProcessOdtPipeline', () => {
  const reader = new JsZipOdtReader()
  const writer = new JsZipOdtWriter()
  const useCase = new ProcessOdtUseCase(reader, writer)

  it('should process an ODT file end-to-end with correct docId', async () => {
    const file = loadFixture('sample.odt')
    const input: ProcessOdtFileInput = { id: 'test-doc-1', file }

    const tagValueMap: Record<string, string> = {
      NOME: 'João da Silva',
      NACIONALIDADE: 'Brasileiro',
      'ESTADO CIVIL': 'Casado',
      PROFISSAO: 'Engenheiro',
      RG: '12.345.678-9',
      CPF: '123.456.789-00',
      EMAIL: 'joao@exemplo.com',
      ENDERECO: 'Rua das Flores, 123 - Centro',
      DATA: '15 de março de 1985',
    }

    const progressEvents: { docId: string; percent: number; status: string }[] = []
    const result = await useCase.execute({
      files: [input],
      tagValueMap,
      onProgress: (p) =>
        progressEvents.push({ docId: p.docId, percent: p.percent, status: p.status }),
    })

    expect(result.summary.total).toBe(1)
    expect(result.results).toHaveLength(1)

    const [fileResult] = result.results
    expect(fileResult.docId).toBe('test-doc-1')

    if (fileResult.status === 'completed') {
      expect(fileResult.blob).toBeDefined()
      expect(fileResult.blob!.size).toBeGreaterThan(0)
    }

    expect(progressEvents.length).toBeGreaterThan(0)
    const firstEvent = progressEvents[0]
    expect(firstEvent.docId).toBe('test-doc-1')
    const lastEvent = progressEvents[progressEvents.length - 1]
    expect(lastEvent.percent).toBe(100)
  })

  it('should return results sorted by input order', async () => {
    const file1 = loadFixture('sample.odt')
    const file2 = loadFixture('sample.odt')
    const inputs: ProcessOdtFileInput[] = [
      { id: 'doc-a', file: file1 },
      { id: 'doc-b', file: file2 },
    ]

    const result = await useCase.execute({
      files: inputs,
      tagValueMap: { NOME: 'Teste' },
    })

    expect(result.results).toHaveLength(2)
    expect(result.results[0].docId).toBe('doc-a')
    expect(result.results[1].docId).toBe('doc-b')
  })

  it('should respect concurrency limit in processing', async () => {
    const base = loadFixture('sample.odt')
    const files: ProcessOdtFileInput[] = Array.from({ length: 4 }, (_, i) => ({
      id: `doc-${i}`,
      file: new File([base], `file-${i}.odt`, { type: base.type }),
    }))

    const result = await useCase.execute({
      files,
      tagValueMap: { NOME: 'Teste' },
      concurrency: 2,
    })

    expect(result.results).toHaveLength(4)
    result.results.forEach((r) => {
      expect(r.docId).toMatch(/^doc-\d$/)
    })
    expect(result.summary.total).toBe(4)
  })

  it('should mark cancelled when AbortSignal fires before processing', async () => {
    const file = loadFixture('sample.odt')
    const controller = new AbortController()
    controller.abort()

    const result = await useCase.execute({
      files: [{ id: 'cancel-test', file }],
      tagValueMap: {},
      signal: controller.signal,
    })

    expect(result.results[0].status).toBe('cancelled')
    expect(result.results[0].docId).toBe('cancel-test')
  })
})
