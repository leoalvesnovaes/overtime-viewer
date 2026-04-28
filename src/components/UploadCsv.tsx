import { useRef, useState } from 'react'
import { FileText, Loader2, UploadCloud } from 'lucide-react'

type UploadCsvProps = {
  error?: string | null
  isLoading?: boolean
  onFileAccepted: (file: File) => void
  selectedFileName?: string
}

const isCsvFile = (file: File) =>
  file.name.toLowerCase().endsWith('.csv') ||
  file.type === 'text/csv' ||
  file.type === 'application/vnd.ms-excel'

export function UploadCsv({
  error,
  isLoading = false,
  onFileAccepted,
  selectedFileName,
}: UploadCsvProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [localError, setLocalError] = useState<string | null>(null)

  const handleFile = (file?: File) => {
    if (!file) {
      return
    }

    if (!isCsvFile(file)) {
      setLocalError('Selecione um arquivo no formato CSV.')
      return
    }

    setLocalError(null)
    onFileAccepted(file)
  }

  return (
    <section
      className={`min-w-0 overflow-hidden rounded-lg border bg-white p-5 shadow-sm transition ${
        isDragging
          ? 'border-teal-400 ring-4 ring-teal-100'
          : 'border-slate-200'
      }`}
      onDragLeave={(event) => {
        event.preventDefault()
        setIsDragging(false)
      }}
      onDragOver={(event) => {
        event.preventDefault()
        setIsDragging(true)
      }}
      onDrop={(event) => {
        event.preventDefault()
        setIsDragging(false)
        handleFile(event.dataTransfer.files[0])
      }}
    >
      <div className="flex min-w-0 flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
            {isLoading ? (
              <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
            ) : (
              <UploadCloud className="h-6 w-6" aria-hidden="true" />
            )}
          </div>
          <div className="min-w-0">
            <h2 className="text-lg font-semibold text-slate-950">
              Importar CSV de horas extras
            </h2>
            <p className="mt-1 text-sm leading-6 text-slate-600">
              Arraste o arquivo CSV ou selecione no computador. O separador e o
              encoding sao detectados automaticamente.
            </p>
            {selectedFileName ? (
              <div className="mt-3 inline-flex max-w-full items-center gap-2 rounded-md bg-slate-100 px-3 py-1 text-sm text-slate-700">
                <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="min-w-0 truncate">{selectedFileName}</span>
              </div>
            ) : null}
          </div>
        </div>

        <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center">
          <input
            ref={inputRef}
            accept=".csv,text/csv"
            className="sr-only"
            disabled={isLoading}
            onChange={(event) => handleFile(event.target.files?.[0])}
            type="file"
          />
          <button
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md bg-teal-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            disabled={isLoading}
            onClick={() => inputRef.current?.click()}
            type="button"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <UploadCloud className="h-4 w-4" aria-hidden="true" />
            )}
            {isLoading ? 'Processando' : 'Selecionar arquivo'}
          </button>
        </div>
      </div>

      {localError || error ? (
        <p className="mt-4 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {localError ?? error}
        </p>
      ) : null}
    </section>
  )
}
