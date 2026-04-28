import Papa from 'papaparse'
import type { ParseError, ParseResult } from 'papaparse'
import {
  CSV_COLUMNS,
  type CsvParseResult,
  type CsvRow,
  type RawCsvRow,
} from '../types/overtime'

const isAcceptedCsvFile = (file: File) =>
  file.name.toLowerCase().endsWith('.csv') ||
  file.type === 'text/csv' ||
  file.type === 'application/vnd.ms-excel'

const mojibakeReplacements: Array<[RegExp, string]> = [
  [/Ã¡/g, 'á'],
  [/Ã /g, 'à'],
  [/Ã£/g, 'ã'],
  [/Ã¢/g, 'â'],
  [/Ã©/g, 'é'],
  [/Ãª/g, 'ê'],
  [/Ã­/g, 'í'],
  [/Ã³/g, 'ó'],
  [/Ã´/g, 'ô'],
  [/Ãµ/g, 'õ'],
  [/Ãº/g, 'ú'],
  [/Ã§/g, 'ç'],
  [/Ã/g, 'Á'],
  [/Ã€/g, 'À'],
  [/Ãƒ/g, 'Ã'],
  [/Ã‰/g, 'É'],
  [/Ã/g, 'Í'],
  [/Ã“/g, 'Ó'],
  [/Ãš/g, 'Ú'],
  [/Ã‡/g, 'Ç'],
  [/Â/g, ''],
]

const repairMojibake = (value: string) =>
  mojibakeReplacements.reduce(
    (currentValue, [pattern, replacement]) =>
      currentValue.replace(pattern, replacement),
    value,
  )

const normalizeHeader = (value: string) =>
  repairMojibake(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

const canonicalColumnByNormalizedName = new Map(
  CSV_COLUMNS.map((column) => [normalizeHeader(column), column]),
)

const stringifyCell = (value: unknown) => {
  if (value === null || value === undefined) {
    return ''
  }

  return String(value).trim()
}

const decodeBuffer = (buffer: ArrayBuffer) => {
  const decoders = [
    { encoding: 'utf-8', fatal: true },
    { encoding: 'windows-1252', fatal: false },
    { encoding: 'iso-8859-1', fatal: false },
  ]

  for (const decoderOptions of decoders) {
    try {
      const decoder = new TextDecoder(decoderOptions.encoding, {
        fatal: decoderOptions.fatal,
      })
      const text = decoder.decode(buffer).replace(/^\uFEFF/, '')

      return {
        encoding: decoderOptions.encoding,
        text,
      }
    } catch {
      // Try the next likely encoding used by corporate CSV exports.
    }
  }

  return {
    encoding: 'utf-8',
    text: new TextDecoder('utf-8').decode(buffer).replace(/^\uFEFF/, ''),
  }
}

const formatParseErrors = (errors: ParseError[]) =>
  errors.map((error) =>
    error.row !== undefined
      ? `Linha ${error.row + 1}: ${error.message}`
      : error.message,
  )

const getMissingColumns = (fields: string[]) => {
  const normalizedFields = new Set(fields.map(normalizeHeader))

  return CSV_COLUMNS.filter(
    (column) => !normalizedFields.has(normalizeHeader(column)),
  )
}

const getOrderedFields = (fields: string[]) => {
  const extras = fields
    .map((field) => repairMojibake(field.trim()))
    .filter(
      (field) =>
        field.length > 0 &&
        !canonicalColumnByNormalizedName.has(normalizeHeader(field)),
    )

  return [...CSV_COLUMNS, ...extras]
}

const normalizeRow = (row: RawCsvRow, fields: string[]): CsvRow => {
  const normalizedRow = getOrderedFields(fields).reduce<CsvRow>(
    (currentRow, field) => {
      currentRow[field] = ''
      return currentRow
    },
    {},
  )

  Object.entries(row).forEach(([field, value]) => {
    const cleanField = repairMojibake(field.trim())
    const canonicalField =
      canonicalColumnByNormalizedName.get(normalizeHeader(cleanField)) ??
      cleanField

    if (canonicalField) {
      normalizedRow[canonicalField] = stringifyCell(value)
    }
  })

  return normalizedRow
}

const hasAnyValue = (row: CsvRow) =>
  Object.values(row).some((value) => value.trim().length > 0)

export async function parseCsvFile(file: File): Promise<CsvParseResult> {
  if (!isAcceptedCsvFile(file)) {
    throw new Error('O arquivo selecionado precisa ser um CSV.')
  }

  const buffer = await file.arrayBuffer()
  const decodedFile = decodeBuffer(buffer)

  return new Promise((resolve, reject) => {
    Papa.parse<RawCsvRow>(decodedFile.text, {
      dynamicTyping: false,
      header: true,
      skipEmptyLines: 'greedy',
      transformHeader: (header) => repairMojibake(header.trim()),
      complete: (results: ParseResult<RawCsvRow>) => {
        const fields = results.meta.fields?.filter(Boolean) ?? []
        const orderedFields = getOrderedFields(fields)
        const rows = results.data
          .map((row) => normalizeRow(row, fields))
          .filter(hasAnyValue)

        resolve({
          errors: formatParseErrors(results.errors),
          meta: {
            delimiter: results.meta.delimiter || 'auto',
            encoding: decodedFile.encoding,
            fields: orderedFields,
            fileName: file.name,
            fileSize: file.size,
            missingColumns: getMissingColumns(fields),
            parsedAt: new Date().toISOString(),
            rowCount: rows.length,
          },
          rows,
        })
      },
      error: (parseError: Error) => {
        reject(parseError)
      },
    })
  })
}
