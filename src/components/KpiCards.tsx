import {
  CalendarCheck2,
  Clock3,
  FileText,
  Scale,
  ShieldAlert,
  UserCheck,
  Users,
} from 'lucide-react'
import type { OvertimeSummary } from '../types/overtime'

type KpiCardsProps = {
  summary: OvertimeSummary
}

const numberFormatter = new Intl.NumberFormat('pt-BR')
const hourFormatter = new Intl.NumberFormat('pt-BR', {
  maximumFractionDigits: 2,
  minimumFractionDigits: 0,
})

export function KpiCards({ summary }: KpiCardsProps) {
  const cards = [
    {
      icon: FileText,
      label: 'Total de registros',
      value: numberFormatter.format(summary.totalRecords),
      tone: 'text-slate-700 bg-slate-100',
    },
    {
      icon: Users,
      label: 'Profissionais unicos',
      value: numberFormatter.format(summary.uniqueProfessionals),
      tone: 'text-teal-700 bg-teal-50',
    },
    {
      icon: UserCheck,
      label: 'Profissionais com horas extras',
      value: numberFormatter.format(summary.professionalsWithOvertime),
      tone: 'text-cyan-700 bg-cyan-50',
    },
    {
      icon: CalendarCheck2,
      label: 'Dias com horas extras',
      value: numberFormatter.format(summary.daysWithOvertime),
      tone: 'text-indigo-700 bg-indigo-50',
    },
    {
      icon: ShieldAlert,
      label: 'Dias acima do limite legal',
      value: numberFormatter.format(summary.daysExceededLegalLimit),
      tone: 'text-rose-700 bg-rose-50',
    },
    {
      icon: Clock3,
      label: 'Total de horas extras',
      value: `${hourFormatter.format(summary.totalOvertimeHours)}h`,
      tone: 'text-amber-700 bg-amber-50',
    },
    {
      icon: Scale,
      label: 'Total excedente no dia',
      value: `${hourFormatter.format(summary.totalExceededDay)}h`,
      tone: 'text-emerald-700 bg-emerald-50',
    },
  ]

  return (
    <section className="grid min-w-0 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon

        return (
          <article
            className="min-w-0 rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
            key={card.label}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-600">
                  {card.label}
                </p>
                <strong className="mt-3 block text-2xl font-semibold text-slate-950">
                  {card.value}
                </strong>
              </div>
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${card.tone}`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
            </div>
          </article>
        )
      })}
    </section>
  )
}
