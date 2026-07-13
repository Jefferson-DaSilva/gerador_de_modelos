import { FileDropZone } from '@presentation/components/ui/FileDropZone'

interface OdtUploadAreaProps {
  onFilesSelected: (files: File[]) => void
}

export function OdtUploadArea({ onFilesSelected }: OdtUploadAreaProps) {
  return (
    <div>
      <FileDropZone
        onFilesSelected={onFilesSelected}
        accept=".odt"
        multiple
      />
    </div>
  )
}
