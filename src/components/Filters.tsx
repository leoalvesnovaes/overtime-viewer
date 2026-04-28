import {
  Badge,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  Hash,
  Landmark,
  Mail,
  MapPin,
  ShieldAlert,
  User,
} from 'lucide-react'
import type {
  BooleanFilter,
  OvertimeFilterOptions,
  OvertimeFilters,
} from '../types/overtime'

type FiltersProps = {
  filters: OvertimeFilters
  onFiltersChange: (filters: OvertimeFilters) => void
  options: OvertimeFilterOptions
  resultCount: number
  totalCount: number
}

type SelectFilterProps = {
  icon: typeof User
  label: string
  onChange: (value: string) => void
  options: string[]
  value: string
}

const booleanOptions: Array<{ label: string; value: BooleanFilter }> = [
  { label: 'Todos', value: 'all' },
  { label: 'Sim', value: 'yes' },
  { label: 'Nao', value: 'no' },
]

function SelectFilter({
  icon: Icon,
  label,
  onChange,
  options,
  value,
}: SelectFilterProps) {
  return (
    <label className="relative block min-w-0">
      <span className="mb-1 block text-xs font-semibold uppercase text-slate-500">
        {label}
      </span>
      <Icon
        className="pointer-events-none absolute left-3 top-[34px] h-4 w-4 text-slate-400"
        aria-hidden="true"
      />
      <select
        className="h-10 w-full appearance-none rounded-md border border-slate-300 bg-white pl-10 pr-8 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:ring-4 focus:ring-teal-100"
        onChange={(event) => onChange(event.target.value)}
        value={value}
      >
        <option value="">Todos</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  )
}

export function Filters({
  filters,
  onFiltersChange,
  options,
  resultCount,
  totalCount,
}: FiltersProps) {
  return (
    <div className="grid min-w-0 gap-3 md:grid-cols-2 xl:grid-cols-4 2xl:grid-cols-5">
      <SelectFilter
        icon={User}
        label="Nome"
        onChange={(name) => onFiltersChange({ ...filters, name })}
        options={options.names}
        value={filters.name}
      />
      <SelectFilter
        icon={Badge}
        label="Matricula"
        onChange={(registration) =>
          onFiltersChange({ ...filters, registration })
        }
        options={options.registrations}
        value={filters.registration}
      />
      <SelectFilter
        icon={Badge}
        label="CPF"
        onChange={(cpf) => onFiltersChange({ ...filters, cpf })}
        options={options.cpfs}
        value={filters.cpf}
      />
      <SelectFilter
        icon={BriefcaseBusiness}
        label="Cargo"
        onChange={(role) => onFiltersChange({ ...filters, role })}
        options={options.roles}
        value={filters.role}
      />
      <SelectFilter
        icon={Landmark}
        label="Centro de Custo"
        onChange={(costCenter) => onFiltersChange({ ...filters, costCenter })}
        options={options.costCenters}
        value={filters.costCenter}
      />
      <SelectFilter
        icon={Building2}
        label="Departamento"
        onChange={(department) => onFiltersChange({ ...filters, department })}
        options={options.departments}
        value={filters.department}
      />
      <SelectFilter
        icon={Building2}
        label="Filial"
        onChange={(branch) => onFiltersChange({ ...filters, branch })}
        options={options.branches}
        value={filters.branch}
      />
      <SelectFilter
        icon={MapPin}
        label="Localizacao"
        onChange={(location) => onFiltersChange({ ...filters, location })}
        options={options.locations}
        value={filters.location}
      />
      <SelectFilter
        icon={Hash}
        label="Pis"
        onChange={(pis) => onFiltersChange({ ...filters, pis })}
        options={options.pisValues}
        value={filters.pis}
      />
      <SelectFilter
        icon={BriefcaseBusiness}
        label="Regime"
        onChange={(workRegime) => onFiltersChange({ ...filters, workRegime })}
        options={options.workRegimes}
        value={filters.workRegime}
      />
      <SelectFilter
        icon={CalendarDays}
        label="Dia"
        onChange={(day) => onFiltersChange({ ...filters, day })}
        options={options.days}
        value={filters.day}
      />

      <label className="relative block min-w-0">
        <span className="mb-1 block text-xs font-semibold uppercase text-slate-500">
          Limite legal
        </span>
        <ShieldAlert
          className="pointer-events-none absolute left-3 top-[34px] h-4 w-4 text-slate-400"
          aria-hidden="true"
        />
        <select
          className="h-10 w-full appearance-none rounded-md border border-slate-300 bg-white pl-10 pr-8 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:ring-4 focus:ring-teal-100"
          onChange={(event) =>
            onFiltersChange({
              ...filters,
              exceededLegalLimit: event.target.value as BooleanFilter,
            })
          }
          value={filters.exceededLegalLimit}
        >
          {booleanOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      <div className="min-w-0 md:col-span-2 xl:col-span-2">
        <SelectFilter
          icon={Mail}
          label="E-mail aprovador"
          onChange={(approverEmail) =>
            onFiltersChange({ ...filters, approverEmail })
          }
          options={options.approverEmails}
          value={filters.approverEmail}
        />
      </div>

      <div className="rounded-md bg-slate-100 px-3 py-2 text-sm font-medium text-slate-600 md:col-span-2 xl:col-span-2 2xl:col-span-5 2xl:text-right">
        {resultCount} / {totalCount} registros
      </div>
    </div>
  )
}
