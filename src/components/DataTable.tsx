type TableRow = Record<string, boolean | number | string | null | undefined>

type DataTableProps = {
  columns: string[]
  emptyMessage?: string
  maxHeightClassName?: string
  rows: TableRow[]
}

const formatCell = (value: TableRow[string]) => {
  if (typeof value === 'boolean') {
    return value ? 'Sim' : 'Nao'
  }

  if (typeof value === 'number') {
    return new Intl.NumberFormat('pt-BR', {
      maximumFractionDigits: 2,
      minimumFractionDigits: 0,
    }).format(value)
  }

  if (value === null || value === undefined) {
    return '-'
  }

  return String(value).trim() || '-'
}

export function DataTable({
  columns,
  emptyMessage = 'Nenhum registro encontrado.',
  maxHeightClassName = 'max-h-[560px]',
  rows,
}: DataTableProps) {
  if (!rows.length) {
    return (
      <div className="px-5 py-10 text-center text-sm text-slate-500">
        {emptyMessage}
      </div>
    )
  }

  const visibleColumns =
    columns.length > 0
      ? columns
      : Array.from(
          rows.reduce<Set<string>>((currentColumns, row) => {
            Object.keys(row).forEach((column) => currentColumns.add(column))
            return currentColumns
          }, new Set<string>()),
        )

  return (
    <div className="w-full min-w-0 overflow-hidden">
      <div
        className={`${maxHeightClassName} w-full max-w-full overflow-auto overscroll-contain`}
      >
        <table className="w-full min-w-max border-separate border-spacing-0 text-left text-xs">
          <thead className="sticky top-0 z-10 bg-slate-100 text-xs font-semibold uppercase text-slate-600">
            <tr>
              {visibleColumns.map((column) => (
                <th
                  className="w-44 max-w-44 whitespace-nowrap border-b border-slate-200 px-3 py-3"
                  key={column}
                >
                  <span className="block truncate">{column}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {rows.map((row, rowIndex) => (
              <tr className="hover:bg-slate-50" key={String(row.id ?? rowIndex)}>
                {visibleColumns.map((column) => (
                  <td
                    className="w-44 max-w-44 px-3 py-3 align-top text-slate-700"
                    key={`${String(row.id ?? rowIndex)}-${column}`}
                  >
                    <span className="line-clamp-2 break-words">
                      {formatCell(row[column])}
                    </span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
