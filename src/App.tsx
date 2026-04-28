import { useMemo, useState } from 'react'
import { BarChart3, FileSpreadsheet, Gauge, Search, Table2, Users } from 'lucide-react'
import { DataTable } from './components/DataTable'
import { Filters } from './components/Filters'
import { KpiCards } from './components/KpiCards'
import { UploadCsv } from './components/UploadCsv'
import { parseCsvFile } from './utils/csvParser'
import {
  buildSummary,
  filterRecords,
  getFilterOptions,
  getProfessionalOvertimeRows,
  normalizeCsvData,
  toTableRows,
} from './utils/dataNormalizer'
import {
  CSV_COLUMNS,
  type CsvParseResult,
  type OvertimeFilters,
} from './types/overtime'

const emptyFilters: OvertimeFilters = {
  approverEmail: '',
  branch: '',
  costCenter: '',
  cpf: '',
  day: '',
  department: '',
  exceededLegalLimit: 'all',
  location: '',
  name: '',
  pis: '',
  registration: '',
  role: '',
  workRegime: '',
}

const tabs = [
  { icon: Users, id: 'professionals', label: 'Profissionais' },
  { icon: Table2, id: 'raw-data', label: 'Dados Brutos' },
  { icon: Gauge, id: 'indicators', label: 'Indicadores' },
] as const

type DashboardTab = (typeof tabs)[number]['id']
type TableRow = Record<string, boolean | number | string>

const hourFormatter = new Intl.NumberFormat('pt-BR', {
  maximumFractionDigits: 2,
  minimumFractionDigits: 0,
})

const getRawRowsForTable = (records: ReturnType<typeof normalizeCsvData>) =>
  records.map((record) => ({
    id: record.id,
    ...record.raw,
  }))

const getIndicatorRows = (summary: ReturnType<typeof buildSummary>): TableRow[] => [
  {
    Indicador: 'Total de registros',
    Valor: summary.totalRecords,
  },
  {
    Indicador: 'Total de profissionais unicos',
    Valor: summary.uniqueProfessionals,
  },
  {
    Indicador: 'Total de profissionais com horas extras',
    Valor: summary.professionalsWithOvertime,
  },
  {
    Indicador: 'Total de dias com horas extras',
    Valor: summary.daysWithOvertime,
  },
  {
    Indicador: 'Total de dias que excederam o limite legal',
    Valor: summary.daysExceededLegalLimit,
  },
  {
    Indicador: 'Total de horas extras',
    Valor: `${hourFormatter.format(summary.totalOvertimeHours)}h`,
  },
  {
    Indicador: 'Total excedente no dia',
    Valor: `${hourFormatter.format(summary.totalExceededDay)}h`,
  },
]

const getMetadataRows = (parseResult: CsvParseResult): TableRow[] => [
  {
    Arquivo: parseResult.meta.fileName,
    Linhas: parseResult.meta.rowCount,
    Separador: parseResult.meta.delimiter,
    Encoding: parseResult.meta.encoding,
    'Colunas ausentes': parseResult.meta.missingColumns.length
      ? parseResult.meta.missingColumns.join(', ')
      : 'Nenhuma',
  },
]

function App() {
  const [parseResult, setParseResult] = useState<CsvParseResult | null>(null)
  const [filters, setFilters] = useState<OvertimeFilters>(emptyFilters)
  const [activeTab, setActiveTab] = useState<DashboardTab>('professionals')
  const [professionalSearch, setProfessionalSearch] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const records = useMemo(
    () => normalizeCsvData(parseResult?.rows ?? []),
    [parseResult],
  )
  const filteredRecords = useMemo(
    () => filterRecords(records, filters),
    [filters, records],
  )
  const summary = useMemo(() => buildSummary(filteredRecords), [filteredRecords])
  const filterOptions = useMemo(() => getFilterOptions(records), [records])
  const professionalRows = useMemo(
    () => getProfessionalOvertimeRows(records, professionalSearch),
    [professionalSearch, records],
  )

  const handleFileAccepted = async (file: File) => {
    setIsLoading(true)
    setError(null)

    try {
      const result = await parseCsvFile(file)

      setParseResult(result)
      setFilters(emptyFilters)
      setProfessionalSearch('')
      setActiveTab('professionals')
    } catch (currentError) {
      setParseResult(null)
      setError(
        currentError instanceof Error
          ? currentError.message
          : 'Nao foi possivel processar o arquivo CSV.',
      )
    } finally {
      setIsLoading(false)
    }
  }

  const hasImportedData = records.length > 0
  const parseWarnings = [
    ...(parseResult?.errors ?? []),
    ...(parseResult?.meta.missingColumns.map(
      (column) => `Coluna obrigatoria nao encontrada: ${column}`,
    ) ?? []),
  ]
  const rawRows = getRawRowsForTable(filteredRecords)
  const treatedRows = toTableRows(filteredRecords)
  const showDetailedFilters = activeTab !== 'professionals'

  return (
    <main className="min-h-screen overflow-x-hidden bg-slate-50 text-slate-950">
      <div className="mx-auto flex w-full max-w-[1600px] min-w-0 flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <header className="flex min-w-0 flex-col gap-5 border-b border-slate-200 pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0 max-w-3xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-md border border-teal-200 bg-teal-50 px-3 py-1 text-sm font-medium text-teal-800">
              <BarChart3 className="h-4 w-4" aria-hidden="true" />
              overtime-viewer
            </div>
            <h1 className="text-3xl font-semibold tracking-normal text-slate-950 sm:text-4xl">
              Viewer de horas extras por profissional
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-7 text-slate-600">
              Importe o CSV oficial de horas extras para corrigir cabecalhos,
              normalizar campos cadastrais e acompanhar os totais iniciais da
              base.
            </p>
          </div>

          <div className="max-w-full rounded-lg border border-slate-200 bg-white px-4 py-3 shadow-sm lg:max-w-md">
            <div className="flex min-w-0 items-center gap-3 text-sm text-slate-600">
              <FileSpreadsheet className="h-5 w-5 text-teal-700" aria-hidden="true" />
              <span className="truncate">
                {parseResult
                  ? `${parseResult.meta.fileName} - ${parseResult.meta.rowCount} registros`
                  : 'Nenhum arquivo importado'}
              </span>
            </div>
          </div>
        </header>

        <UploadCsv
          error={error}
          isLoading={isLoading}
          onFileAccepted={handleFileAccepted}
          selectedFileName={parseResult?.meta.fileName}
        />

        {parseWarnings.length ? (
          <section className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            <h2 className="font-semibold">Avisos de leitura</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {parseWarnings.slice(0, 8).map((parseWarning) => (
                <li key={parseWarning}>{parseWarning}</li>
              ))}
            </ul>
          </section>
        ) : null}

        {hasImportedData && parseResult ? (
          <>
            <section className="min-w-0 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
              {showDetailedFilters ? (
                <div className="flex flex-col gap-4 border-b border-slate-200 px-5 py-4">
                  <div>
                    <h2 className="text-lg font-semibold text-slate-950">
                      Filtros
                    </h2>
                    <p className="text-sm text-slate-600">
                      Exibindo {filteredRecords.length} de {records.length}{' '}
                      registros importados.
                    </p>
                  </div>
                  <Filters
                    filters={filters}
                    onFiltersChange={setFilters}
                    options={filterOptions}
                    resultCount={filteredRecords.length}
                    totalCount={records.length}
                  />
                </div>
              ) : null}

              <div className="flex min-w-0 gap-2 overflow-x-auto border-b border-slate-200 px-5 py-3">
                {tabs.map((tab) => {
                  const Icon = tab.icon
                  const isActive = activeTab === tab.id

                  return (
                    <button
                      className={`inline-flex min-h-10 shrink-0 items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold transition ${
                        isActive
                          ? 'bg-teal-700 text-white shadow-sm'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'
                      }`}
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      type="button"
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      {tab.label}
                    </button>
                  )
                })}
              </div>

              {activeTab === 'professionals' ? (
                <div className="grid min-w-0 gap-4 p-4 sm:p-5">
                  <section className="min-w-0 overflow-hidden rounded-lg border border-slate-200">
                    <div className="border-b border-slate-200 px-4 py-3">
                      <label className="relative block max-w-md">
                        <span className="sr-only">
                          Buscar por nome do profissional
                        </span>
                        <Search
                          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                          aria-hidden="true"
                        />
                        <input
                          className="h-10 w-full rounded-md border border-slate-300 bg-white pl-10 pr-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:ring-4 focus:ring-teal-100"
                          onChange={(event) =>
                            setProfessionalSearch(event.target.value)
                          }
                          placeholder="Buscar por nome"
                          type="search"
                          value={professionalSearch}
                        />
                      </label>
                    </div>
                    <DataTable
                      columns={['Nome', 'Total de Horas Extras']}
                      emptyMessage="Nenhum profissional com horas extras encontrado."
                      rows={professionalRows}
                    />
                  </section>
                </div>
              ) : null}

              {activeTab === 'raw-data' ? (
                <div className="grid min-w-0 gap-4 p-4 sm:p-5">
                  <section className="min-w-0 overflow-hidden rounded-lg border border-slate-200">
                    <div className="border-b border-slate-200 px-4 py-3">
                      <h3 className="font-semibold text-slate-950">
                        Tabela completa importada
                      </h3>
                    </div>
                    <DataTable
                      columns={parseResult.meta.fields}
                      rows={rawRows}
                    />
                  </section>
                </div>
              ) : null}

              {activeTab === 'indicators' ? (
                <div className="grid min-w-0 gap-4 p-4 sm:p-5">
                  <KpiCards summary={summary} />

                  <section className="min-w-0 overflow-hidden rounded-lg border border-slate-200">
                    <div className="border-b border-slate-200 px-4 py-3">
                      <h3 className="font-semibold text-slate-950">
                        Resumo dos indicadores
                      </h3>
                    </div>
                    <DataTable
                      columns={['Indicador', 'Valor']}
                      maxHeightClassName="max-h-96"
                      rows={getIndicatorRows(summary)}
                    />
                  </section>

                  <section className="min-w-0 overflow-hidden rounded-lg border border-slate-200">
                    <div className="border-b border-slate-200 px-4 py-3">
                      <h3 className="font-semibold text-slate-950">
                        Metadados do arquivo
                      </h3>
                    </div>
                    <DataTable
                      columns={[
                        'Arquivo',
                        'Linhas',
                        'Separador',
                        'Encoding',
                        'Colunas ausentes',
                      ]}
                      maxHeightClassName="max-h-48"
                      rows={getMetadataRows(parseResult)}
                    />
                  </section>

                  <section className="min-w-0 overflow-hidden rounded-lg border border-slate-200">
                    <div className="border-b border-slate-200 px-4 py-3">
                      <h3 className="font-semibold text-slate-950">
                        Dados normalizados
                      </h3>
                    </div>
                    <DataTable
                      columns={[...CSV_COLUMNS]}
                      rows={treatedRows}
                    />
                  </section>
                </div>
              ) : null}
            </section>
          </>
        ) : (
          <section className="rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center shadow-sm">
            <FileSpreadsheet
              className="mx-auto h-10 w-10 text-slate-400"
              aria-hidden="true"
            />
            <h2 className="mt-4 text-lg font-semibold text-slate-950">
              Aguardando importacao
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-slate-600">
              A tabela e os indicadores aparecem aqui assim que o CSV for
              processado.
            </p>
          </section>
        )}
      </div>
    </main>
  )
}

export default App
