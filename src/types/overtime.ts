export const CSV_COLUMNS = [
  'Matrícula',
  'Nome',
  'CPF',
  'Cargo',
  'Centro de Custo',
  'Código Interno',
  'Código de Centro de Custo',
  'Data de Admissão',
  'Data de Demissão',
  'Data de Nascimento',
  'Departamento',
  'Filial',
  'Localização',
  'Pis',
  'Regime de trabalho',
  'Batidas',
  'Dia',
  'E-mail do usuário que aprovou a hora',
  'Escala',
  'Excedeu o limite legal',
  'Hora Adicional',
  'Horas Extras',
  'Horas extras n/a',
  'Jornada',
  'Total excedente no dia',
] as const

export type CsvColumn = (typeof CSV_COLUMNS)[number]
export type CsvRow = Record<string, string>
export type RawCsvRow = Record<string, unknown>
export type BooleanFilter = 'all' | 'yes' | 'no'

export type CsvParseResult = {
  errors: string[]
  meta: {
    delimiter: string
    encoding: string
    fields: string[]
    fileName: string
    fileSize: number
    missingColumns: string[]
    parsedAt: string
    rowCount: number
  }
  rows: CsvRow[]
}

export type OvertimeRecord = {
  additionalHour: string
  admissionDate: string
  approverEmail: string
  birthDate: string
  branch: string
  costCenter: string
  costCenterCode: string
  cpf: string
  day: string
  department: string
  dismissalDate: string
  exceededLegalLimit: boolean
  exceededLegalLimitLabel: string
  id: string
  internalCode: string
  location: string
  name: string
  overtimeHours: number
  overtimeHoursHHMM: string
  overtimeUnavailable: string
  pis: string
  punches: string
  raw: CsvRow
  registration: string
  role: string
  schedule: string
  totalExceededDay: number
  totalExceededDayHHMM: string
  workRegime: string
  workday: string
}

export type OvertimeSummary = {
  daysExceededLegalLimit: number
  daysWithOvertime: number
  professionalsWithOvertime: number
  totalExceededDay: number
  totalOvertimeHours: number
  totalRecords: number
  uniqueProfessionals: number
}

export type OvertimeFilters = {
  approverEmail: string
  branch: string
  costCenter: string
  cpf: string
  day: string
  department: string
  exceededLegalLimit: BooleanFilter
  location: string
  name: string
  pis: string
  registration: string
  role: string
  workRegime: string
}

export type OvertimeFilterOptions = {
  approverEmails: string[]
  branches: string[]
  costCenters: string[]
  cpfs: string[]
  days: string[]
  departments: string[]
  locations: string[]
  names: string[]
  pisValues: string[]
  registrations: string[]
  roles: string[]
  workRegimes: string[]
}
