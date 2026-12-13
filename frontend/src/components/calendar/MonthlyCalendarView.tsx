import { AlertTriangle, Calendar as CalendarIcon } from 'lucide-react'
import { CalendarEvent } from '../../types/calendar'
import DayCell from './DayCell'

interface Props {
  selectedDate: Date
  events: CalendarEvent[]
  loading: boolean
  error: string | null
  onSelectDate: (date: Date) => void
  onSelectEvent: (event: CalendarEvent) => void
  onRetry?: () => void
}

const WEEKDAY_HEADERS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']

function isSameLocalDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

function getMonthGridDays(selectedDate: Date): Date[] {
  const year = selectedDate.getFullYear()
  const month = selectedDate.getMonth()
  const firstOfMonth = new Date(year, month, 1)
  const startOffset = firstOfMonth.getDay()
  const gridStart = new Date(year, month, 1 - startOffset)

  return Array.from({ length: 42 }, (_, i) => {
    return new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i)
  })
}

export default function MonthlyCalendarView({
  selectedDate,
  events,
  loading,
  error,
  onSelectDate,
  onSelectEvent,
  onRetry,
}: Props) {
  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-4 animate-pulse">
        <div className="grid grid-cols-7 gap-2 mb-3">
          {WEEKDAY_HEADERS.map((d) => (
            <div key={d} className="h-6 bg-slate-200 rounded" />
          ))}
        </div>
        <div className="grid grid-cols-7 gap-2">
          {Array.from({ length: 35 }).map((_, idx) => (
            <div key={idx} className="h-20 bg-slate-100 rounded" />
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div
        role="alert"
        className="bg-red-50 border border-red-200 text-red-800 rounded-xl p-4 flex items-center justify-between gap-4"
      >
        <div className="flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-red-600 shrink-0" />
          <p className="text-sm font-medium">{error}</p>
        </div>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="px-3 py-1.5 text-xs font-semibold bg-red-600 text-white rounded-lg hover:bg-red-700"
          >
            Reintentar
          </button>
        )}
      </div>
    )
  }

  const gridDays = getMonthGridDays(selectedDate)
  const today = new Date()
  const currentMonth = selectedDate.getMonth()
  const currentYear = selectedDate.getFullYear()

  const monthEvents = events.filter((event) => {
    const d = new Date(event.startDatetime)
    return d.getFullYear() === currentYear && d.getMonth() === currentMonth
  })

  return (
    <div className="space-y-3">
      {monthEvents.length === 0 && (
        <div className="bg-white border border-dashed border-slate-300 rounded-xl p-4 flex items-center gap-3 text-slate-600 text-sm">
          <CalendarIcon className="w-5 h-5 text-slate-400 shrink-0" />
          <span>No hay eventos registrados para este mes.</span>
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50">
          {WEEKDAY_HEADERS.map((dayName) => (
            <div
              key={dayName}
              className="py-2 text-center text-xs font-semibold uppercase text-slate-600 border-r border-slate-200 last:border-r-0"
            >
              {dayName}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7">
          {gridDays.map((day) => {
            const dayEvents = events.filter((e) =>
              isSameLocalDay(new Date(e.startDatetime), day)
            )
            return (
              <DayCell
                key={day.toISOString()}
                date={day}
                isCurrentMonth={day.getMonth() === currentMonth}
                isToday={isSameLocalDay(day, today)}
                isSelected={isSameLocalDay(day, selectedDate)}
                events={dayEvents}
                onSelectDate={onSelectDate}
                onSelectEvent={onSelectEvent}
              />
            )
          })}
        </div>
      </div>
    </div>
  )
}
