import {
  type CsvRow,
  type OvertimeFilterOptions,
  type OvertimeFilters,
  type OvertimeRecord,
  type OvertimeSummary,
} from '../types/overtime'

export const normalizeText = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()

export const parseHours = (value: string) => {
  const compactValue = value.trim().toLowerCase().replace(/\s/g, '')

  if (!compactValue) {
    return 0
  }

  const timeParts = compactValue.split(':')
  if (
    (timeParts.length === 2 || timeParts.length === 3) &&
    timeParts.every((part) => /^\d+$/.test(part))
  ) {
    const hours = Number(timeParts[0] ?? 0)
    const minutes = Number(timeParts[1] ?? 0)
    const seconds = Number(timeParts[2] ?? 0)

    return hours + minutes / 60 + seconds / 3600
  }

  const hourMarkerMatch = compactValue
    .replace(',', '.')
    .match(/^(\d+(?:\.\d+)?)h(?:(\d{1,2})m?)?$/)

  if (hourMarkerMatch) {
    const [, hours, minutes = '0'] = hourMarkerMatch
    return Number(hours) + Number(minutes) / 60
  }

  const numericValue = Number(compactValue.replace(',', '.'))
  return Number.isFinite(numericValue) && numericValue > 0 ? numericValue : 0
}

const formatHoursHHMM = (hours: number) => {
  if (!Number.isFinite(hours) || hours <= 0) {
    return '00:00'
  }

  const totalMinutes = Math.round(hours * 60)
  const formattedHours = String(Math.floor(totalMinutes / 60)).padStart(2, '0')
  const formattedMinutes = String(totalMinutes % 60).padStart(2, '0')

  return `${formattedHours}:${formattedMinutes}`
}

const parseBoolean = (value: string) => {
  const normalizedValue = normalizeText(value)

  return [
    '1',
    's',
    'sim',
    'true',
    'yes',
    'y',
    'excedeu',
    'excedido',
  ].includes(normalizedValue)
}

const getProfessionalKey = (record: OvertimeRecord) =>
  normalizeText(
    record.registration ||
      record.cpf ||
      record.pis ||
      record.internalCode ||
      record.name,
  )

const getUniqueDayKey = (record: OvertimeRecord) =>
  `${getProfessionalKey(record)}|${normalizeText(record.day)}`

export function normalizeCsvData(rows: CsvRow[]): OvertimeRecord[] {
  return rows.map((row, index) => {
    const overtimeHours = parseHours(row['Horas Extras'] ?? '')
    const totalExceededDay = parseHours(row['Total excedente no dia'] ?? '')
    const exceededLegalLimit = parseBoolean(row['Excedeu o limite legal'] ?? '')

    return {
      additionalHour: row['Hora Adicional'] ?? '',
      admissionDate: row['Data de Admissão'] ?? '',
      approverEmail: row['E-mail do usuário que aprovou a hora'] ?? '',
      birthDate: row['Data de Nascimento'] ?? '',
      branch: row.Filial ?? '',
      costCenter: row['Centro de Custo'] ?? '',
      costCenterCode: row['Código de Centro de Custo'] ?? '',
      cpf: row.CPF ?? '',
      day: row.Dia ?? '',
      department: row.Departamento ?? '',
      dismissalDate: row['Data de Demissão'] ?? '',
      exceededLegalLimit,
      exceededLegalLimitLabel: exceededLegalLimit ? 'Sim' : 'Nao',
      id: `${index}-${row['Matrícula'] ?? ''}-${row.Pis ?? ''}-${row.Dia ?? ''}`,
      internalCode: row['Código Interno'] ?? '',
      location: row['Localização'] ?? '',
      name: row.Nome ?? '',
      overtimeHours,
      overtimeHoursHHMM: formatHoursHHMM(overtimeHours),
      overtimeUnavailable: row['Horas extras n/a'] ?? '',
      pis: row.Pis ?? '',
      punches: row.Batidas ?? '',
      raw: row,
      registration: row['Matrícula'] ?? '',
      role: row.Cargo ?? '',
      schedule: row.Escala ?? '',
      totalExceededDay,
      totalExceededDayHHMM: formatHoursHHMM(totalExceededDay),
      workRegime: row['Regime de trabalho'] ?? '',
      workday: row.Jornada ?? '',
    }
  })
}

export function buildSummary(records: OvertimeRecord[]): OvertimeSummary {
  const uniqueProfessionals = new Set(
    records.map(getProfessionalKey).filter(Boolean),
  )
  const professionalsWithOvertime = new Set(
    records
      .filter((record) => record.overtimeHours > 0)
      .map(getProfessionalKey)
      .filter(Boolean),
  )
  const daysWithOvertime = new Set(
    records
      .filter((record) => record.overtimeHours > 0)
      .map(getUniqueDayKey)
      .filter((key) => key !== '|'),
  )
  const daysExceededLegalLimit = new Set(
    records
      .filter((record) => record.exceededLegalLimit)
      .map(getUniqueDayKey)
      .filter((key) => key !== '|'),
  )

  return {
    daysExceededLegalLimit: daysExceededLegalLimit.size,
    daysWithOvertime: daysWithOvertime.size,
    professionalsWithOvertime: professionalsWithOvertime.size,
    totalExceededDay: records.reduce(
      (total, record) => total + record.totalExceededDay,
      0,
    ),
    totalOvertimeHours: records.reduce(
      (total, record) => total + record.overtimeHours,
      0,
    ),
    totalRecords: records.length,
    uniqueProfessionals: uniqueProfessionals.size,
  }
}

export function filterRecords(
  records: OvertimeRecord[],
  filters: OvertimeFilters,
) {
  const selectedName = normalizeText(filters.name)
  const selectedRegistration = normalizeText(filters.registration)
  const selectedCpf = normalizeText(filters.cpf)
  const selectedRole = normalizeText(filters.role)
  const selectedCostCenter = normalizeText(filters.costCenter)
  const selectedDepartment = normalizeText(filters.department)
  const selectedBranch = normalizeText(filters.branch)
  const selectedLocation = normalizeText(filters.location)
  const selectedPis = normalizeText(filters.pis)
  const selectedWorkRegime = normalizeText(filters.workRegime)
  const selectedDay = normalizeText(filters.day)
  const selectedApproverEmail = normalizeText(filters.approverEmail)

  return records.filter((record) => {
    const matchesName =
      !selectedName || normalizeText(record.name).includes(selectedName)
    const matchesRegistration =
      !selectedRegistration ||
      normalizeText(record.registration) === selectedRegistration
    const matchesCpf = !selectedCpf || normalizeText(record.cpf) === selectedCpf
    const matchesRole = !selectedRole || normalizeText(record.role) === selectedRole
    const matchesCostCenter =
      !selectedCostCenter ||
      normalizeText(record.costCenter) === selectedCostCenter
    const matchesDepartment =
      !selectedDepartment ||
      normalizeText(record.department) === selectedDepartment
    const matchesBranch =
      !selectedBranch || normalizeText(record.branch) === selectedBranch
    const matchesLocation =
      !selectedLocation || normalizeText(record.location) === selectedLocation
    const matchesPis = !selectedPis || normalizeText(record.pis) === selectedPis
    const matchesWorkRegime =
      !selectedWorkRegime ||
      normalizeText(record.workRegime) === selectedWorkRegime
    const matchesDay = !selectedDay || normalizeText(record.day) === selectedDay
    const matchesExceededLegalLimit =
      filters.exceededLegalLimit === 'all' ||
      (filters.exceededLegalLimit === 'yes' && record.exceededLegalLimit) ||
      (filters.exceededLegalLimit === 'no' && !record.exceededLegalLimit)
    const matchesApproverEmail =
      !selectedApproverEmail ||
      normalizeText(record.approverEmail) === selectedApproverEmail

    return (
      matchesName &&
      matchesRegistration &&
      matchesCpf &&
      matchesRole &&
      matchesCostCenter &&
      matchesDepartment &&
      matchesBranch &&
      matchesLocation &&
      matchesPis &&
      matchesWorkRegime &&
      matchesDay &&
      matchesExceededLegalLimit &&
      matchesApproverEmail
    )
  })
}

export function getFilterOptions(
  records: OvertimeRecord[],
): OvertimeFilterOptions {
  const getUniqueSortedValues = (values: string[]) =>
    Array.from(new Set(values.map((value) => value.trim()).filter(Boolean))).sort(
      (firstValue, secondValue) => firstValue.localeCompare(secondValue),
    )

  return {
    approverEmails: getUniqueSortedValues(
      records.map((record) => record.approverEmail),
    ),
    branches: getUniqueSortedValues(records.map((record) => record.branch)),
    costCenters: getUniqueSortedValues(
      records.map((record) => record.costCenter),
    ),
    cpfs: getUniqueSortedValues(records.map((record) => record.cpf)),
    days: getUniqueSortedValues(records.map((record) => record.day)),
    departments: getUniqueSortedValues(
      records.map((record) => record.department),
    ),
    locations: getUniqueSortedValues(records.map((record) => record.location)),
    names: getUniqueSortedValues(records.map((record) => record.name)),
    pisValues: getUniqueSortedValues(records.map((record) => record.pis)),
    registrations: getUniqueSortedValues(
      records.map((record) => record.registration),
    ),
    roles: getUniqueSortedValues(records.map((record) => record.role)),
    workRegimes: getUniqueSortedValues(records.map((record) => record.workRegime)),
  }
}

export function getProfessionalOvertimeRows(
  records: OvertimeRecord[],
  searchTerm: string,
) {
  const selectedName = normalizeText(searchTerm)
  const professionalsByName = records.reduce<
    Map<string, { name: string; totalOvertimeHours: number }>
  >((professionals, record) => {
    const name = record.name.trim()

    if (!name) {
      return professionals
    }

    const key = normalizeText(name)
    const currentProfessional = professionals.get(key)
    const overtimeHours =
      Number.isFinite(record.overtimeHours) && record.overtimeHours > 0
        ? record.overtimeHours
        : 0

    if (currentProfessional) {
      currentProfessional.totalOvertimeHours += overtimeHours
    } else {
      professionals.set(key, {
        name,
        totalOvertimeHours: overtimeHours,
      })
    }

    return professionals
  }, new Map())

  return Array.from(professionalsByName.entries())
    .filter(([, professional]) => professional.totalOvertimeHours > 0)
    .filter(
      ([, professional]) =>
        !selectedName || normalizeText(professional.name).includes(selectedName),
    )
    .sort(([, firstProfessional], [, secondProfessional]) => {
      const totalComparison =
        secondProfessional.totalOvertimeHours -
        firstProfessional.totalOvertimeHours

      if (totalComparison !== 0) {
        return totalComparison
      }

      return firstProfessional.name.localeCompare(secondProfessional.name, 'pt-BR')
    })
    .map(([key, professional]) => ({
      id: key,
      Nome: professional.name,
      'Total de Horas Extras': formatHoursHHMM(
        professional.totalOvertimeHours,
      ),
    }))
}

export function toTableRows(records: OvertimeRecord[]) {
  return records.map((record) => ({
    id: record.id,
    Matrícula: record.registration,
    Nome: record.name,
    CPF: record.cpf,
    Cargo: record.role,
    'Centro de Custo': record.costCenter,
    'Código Interno': record.internalCode,
    'Código de Centro de Custo': record.costCenterCode,
    'Data de Admissão': record.admissionDate,
    'Data de Demissão': record.dismissalDate,
    'Data de Nascimento': record.birthDate,
    Departamento: record.department,
    Filial: record.branch,
    Localização: record.location,
    Pis: record.pis,
    'Regime de trabalho': record.workRegime,
    Batidas: record.punches,
    Dia: record.day,
    'E-mail do usuário que aprovou a hora': record.approverEmail,
    Escala: record.schedule,
    'Excedeu o limite legal': record.exceededLegalLimitLabel,
    'Hora Adicional': record.additionalHour,
    'Horas Extras': record.overtimeHoursHHMM,
    'Horas extras n/a': record.overtimeUnavailable,
    Jornada: record.workday,
    'Total excedente no dia': record.totalExceededDayHHMM,
  }))
}
