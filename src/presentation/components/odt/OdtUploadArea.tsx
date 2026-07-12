import { FileDropZone } from '@presentation/components/ui/FileDropZone'

interface OdtUploadAreaProps {
  onFilesSelected: (files: File[]) => void
  disabled?: boolean
}

export function OdtUploadArea({ onFilesSelected, disabled }: OdtUploadAreaProps) {
  return (
    <div>
      <FileDropZone
        onFilesSelected={onFilesSelected}
        accept=".odt"
        multiple
        disabled={disabled}
      />
    </div>
  )
}
