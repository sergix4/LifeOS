interface Props {
  selectedMonth: number
  onSelectMonth: (month: number) => void
  months?: number[]
}

export default function MonthSelector({
  selectedMonth,
  onSelectMonth,
  months = [1, 2, 3, 4],
}: Props) {
  return (
    <div className="inline-flex flex-wrap gap-2 bg-white p-1.5 rounded-xl border border-slate-200 shadow-sm" role="tablist" aria-label="Selector de mes">
      {months.map((month) => {
        const isActive = selectedMonth === month
        return (
          <button
            key={month}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelectMonth(month)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              isActive
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            Mes {month}
          </button>
        )
      })}
    </div>
  )
}
