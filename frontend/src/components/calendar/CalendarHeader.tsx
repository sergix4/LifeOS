import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'

export type CalendarViewMode = 'weekly' | 'monthly'

interface Props {
  viewMode: CalendarViewMode
  selectedDate: Date
  onChangeViewMode: (mode: CalendarViewMode) => void
  onNavigatePrev: () => void
  onNavigateNext: () => void
  onNavigateToday: () => void
  onOpenNewEvent: () => void
}

function formatHeaderLabel(viewMode: CalendarViewMode, selectedDate: Date): string {
  const monthFormatter = new Intl.DateTimeFormat('es-CO', {
    month: 'long',
    year: 'numeric',
  })

  if (viewMode === 'monthly') {
    const label = monthFormatter.format(selectedDate)
    return label.charAt(0).toUpperCase() + label.slice(1)
  }

  const weekStart = new Date(
    selectedDate.getFullYear(),
    selectedDate.getMonth(),
    selectedDate.getDate() - selectedDate.getDay()
  )
  const weekEnd = new Date(
    weekStart.getFullYear(),
    weekStart.getMonth(),
    weekStart.getDate() + 6
  )

  const shortFmt = new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short' })
  return `${shortFmt.format(weekStart)} – ${shortFmt.format(weekEnd)} ${weekEnd.getFullYear()}`
}

export default function CalendarHeader({
  viewMode,
  selectedDate,
  onChangeViewMode,
  onNavigatePrev,
  onNavigateNext,
  onNavigateToday,
  onOpenNewEvent,
}: Props) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-3 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex rounded-lg bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => onChangeViewMode('weekly')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
              viewMode === 'weekly'
                ? 'bg-white text-indigo-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Semanal
          </button>
          <button
            type="button"
            onClick={() => onChangeViewMode('monthly')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
              viewMode === 'monthly'
                ? 'bg-white text-indigo-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Mensual
          </button>
        </div>

        <div className="flex items-center gap-1 ml-1">
          <button
            type="button"
            onClick={onNavigatePrev}
            aria-label="Periodo anterior"
            className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onNavigateToday}
            className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-100"
          >
            Hoy
          </button>
          <button
            type="button"
            onClick={onNavigateNext}
            aria-label="Periodo siguiente"
            className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <h2 className="text-base font-semibold text-slate-900 ml-2">
          {formatHeaderLabel(viewMode, selectedDate)}
        </h2>
      </div>

      <button
        type="button"
        onClick={onOpenNewEvent}
        className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg transition-colors"
      >
        <Plus className="w-4 h-4" />
        Nuevo evento
      </button>
    </div>
  )
}
