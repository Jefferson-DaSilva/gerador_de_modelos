import { useCallback, useRef, useState, type DragEvent } from 'react'

const DEFAULT_MAX_SIZE = 10 * 1024 * 1024

interface FileDropZoneProps {
  onFilesSelected: (files: File[]) => void
  accept?: string
  multiple?: boolean
  disabled?: boolean
  maxSize?: number
}

export function FileDropZone({
  onFilesSelected,
  accept = '.odt',
  multiple = true,
  disabled = false,
  maxSize = DEFAULT_MAX_SIZE,
}: FileDropZoneProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const validateFiles = useCallback(
    (files: File[]): File[] => {
      const acceptedExtensions = accept.split(',').map((ext) => ext.trim().toLowerCase())
      const valid: File[] = []
      const errors: string[] = []

      for (const file of files) {
        const ext = '.' + file.name.split('.').pop()?.toLowerCase()
        if (!acceptedExtensions.includes(ext)) {
          errors.push(`"${file.name}" não é um ficheiro ${accept.toUpperCase()} válido.`)
          continue
        }
        if (file.size > maxSize) {
          const maxMB = (maxSize / (1024 * 1024)).toFixed(0)
          errors.push(`"${file.name}" excede o limite de ${maxMB} MB.`)
          continue
        }
        valid.push(file)
      }

      if (errors.length > 0) {
        setError(errors.join(' '))
      } else {
        setError(null)
      }

      return valid
    },
    [accept, maxSize],
  )

  const handleDragOver = useCallback((e: DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback(
    (e: DragEvent) => {
      e.preventDefault()
      e.stopPropagation()
      setIsDragging(false)
      if (disabled) return

      const files = validateFiles(Array.from(e.dataTransfer.files))
      if (files.length > 0) {
        onFilesSelected(files)
      }
    },
    [disabled, onFilesSelected, validateFiles],
  )

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files || [])
      const valid = validateFiles(files)
      if (valid.length > 0) {
        onFilesSelected(valid)
      }
      if (inputRef.current) {
        inputRef.current.value = ''
      }
    },
    [onFilesSelected, validateFiles],
  )

  const handleClick = () => {
    if (!disabled) {
      inputRef.current?.click()
    }
  }

  const maxMB = (maxSize / (1024 * 1024)).toFixed(0)

  return (
    <div>
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={handleClick}
        role="button"
        tabIndex={disabled ? -1 : 0}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && !disabled) {
            e.preventDefault()
            inputRef.current?.click()
          }
        }}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-8 transition-colors ${
          isDragging
            ? 'border-blue-500 bg-blue-50'
            : 'border-gray-300 hover:border-gray-400 hover:bg-gray-50'
        } ${disabled ? 'cursor-not-allowed opacity-50' : ''}`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={handleFileChange}
          className="hidden"
          disabled={disabled}
          aria-describedby="dropzone-hint"
        />
        <svg
          className="mb-3 h-10 w-10 text-gray-400"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
          />
        </svg>
        <p className="text-sm text-gray-600">
          <span className="font-medium text-blue-600">Clique para selecionar</span> ou arraste ficheiros .odt
        </p>
        <p id="dropzone-hint" className="mt-1 text-xs text-gray-500">
          Formatos aceitos: {accept.toUpperCase()} — Máximo {maxMB} MB por ficheiro
        </p>
      </div>
      {error && (
        <p className="mt-2 text-xs text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
