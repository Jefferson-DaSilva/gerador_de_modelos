import { FileDropZone } from '@presentation/components/ui/FileDropZone'

interface OdtUploadAreaProps {
  onFilesSelected: (files: File[]) => void
  disabled?: boolean
}

export function OdtUploadArea({ onFilesSelected, disabled }: OdtUploadAreaProps) {
  return (
    <div>
      <h3 className="mb-2 text-sm font-medium text-gray-700">Modelos ODT</h3>
      <FileDropZone
        onFilesSelected={onFilesSelected}
        accept=".odt"
        multiple
        disabled={disabled}
      />
    </div>
  )
}
