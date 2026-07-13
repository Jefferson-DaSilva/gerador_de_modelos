import type { ProcessOdtInput, ProcessOdtOutput, ProcessOdtFileResult } from '@application/dto/ProcessOdtDTO'
import type { IOdtReader } from '@application/ports/IOdtReader'
import type { IOdtWriter } from '@application/ports/IOdtWriter'
import { TagReplacer } from '@domain/services/TagReplacer'

export class ProcessOdtUseCase {
  constructor(
    private readonly odtReader: IOdtReader,
    private readonly odtWriter: IOdtWriter,
  ) {}

  async execute(input: ProcessOdtInput): Promise<ProcessOdtOutput> {
    const { files, tagValueMap, onProgress, signal } = input
    const concurrency = input.concurrency ?? Math.min(navigator.hardwareConcurrency - 1 || 1, 4)
    const results: ProcessOdtFileResult[] = []

    const processFile = async (docId: string, file: File): Promise<void> => {
      const result: ProcessOdtFileResult = {
        docId,
        fileName: file.name,
        status: 'processing',
      }

      try {
        if (signal?.aborted) {
          result.status = 'cancelled'
          onProgress?.({ docId, fileName: file.name, percent: 0, status: 'cancelled' })
          results.push(result)
          return
        }

        onProgress?.({ docId, fileName: file.name, percent: 10, status: 'processing' })

        const buffer = await file.arrayBuffer()
        const xmlContent = await this.odtReader.readContentXml(buffer)

        if (signal?.aborted) {
          result.status = 'cancelled'
          onProgress?.({ docId, fileName: file.name, percent: 30, status: 'cancelled' })
          results.push(result)
          return
        }

        onProgress?.({ docId, fileName: file.name, percent: 30, status: 'processing' })

        const tags = this.odtReader.extractTags(xmlContent)
        if (tags.length === 0) {
          result.status = 'failed'
          result.error = 'Nenhuma tag {{...}} encontrada no documento'
          onProgress?.({ docId, fileName: file.name, percent: 100, status: 'failed' })
          results.push(result)
          return
        }

        onProgress?.({ docId, fileName: file.name, percent: 40, status: 'processing' })

        const { replaced: modifiedXml, count: replacedCount } = TagReplacer.replace(xmlContent, tagValueMap)

        const unmatched = TagReplacer.validateAllTagsReplaced(xmlContent, tagValueMap)

        onProgress?.({ docId, fileName: file.name, percent: 60, status: 'processing' })

        const blob = await this.odtWriter.buildOdt(buffer, modifiedXml)

        result.status = 'completed'
        result.blob = blob
        result.replacedTags = replacedCount
        result.unmatchedTags = unmatched.length > 0 ? unmatched : undefined
        onProgress?.({ docId, fileName: file.name, percent: 100, status: 'completed' })
      } catch (err) {
        console.error(`[ProcessOdt] Erro ao processar "${file.name}":`, err)
        result.status = 'failed'
        result.error = err instanceof Error ? err.message : 'Erro desconhecido ao processar o ficheiro'
        onProgress?.({ docId, fileName: file.name, percent: 100, status: 'failed' })
      }

      results.push(result)
    }

    let index = 0
    const running = new Set<Promise<void>>()

    const runNext = async (): Promise<void> => {
      while (index < files.length && !signal?.aborted) {
        const item = files[index]
        index++

        const task = processFile(item.id, item.file).finally(() => {
          running.delete(task)
        })
        running.add(task)

        if (running.size >= concurrency) {
          await Promise.race(running)
        }
      }
    }

    const launchers = Array.from({ length: concurrency }, () => runNext())
    await Promise.allSettled(launchers)
    await Promise.allSettled(running)

    const resultsInOrder = files.map((f) => {
      const match = results.find((r) => r.docId === f.id)
      return match ?? {
        docId: f.id,
        fileName: f.file.name,
        status: 'cancelled' as const,
        error: 'Processamento não concluído',
      }
    })

    return {
      results: resultsInOrder,
      summary: {
        total: files.length,
        succeeded: resultsInOrder.filter((r) => r.status === 'completed').length,
        failed: resultsInOrder.filter((r) => r.status === 'failed').length,
        cancelled: resultsInOrder.filter((r) => r.status === 'cancelled').length,
      },
    }
  }
}
