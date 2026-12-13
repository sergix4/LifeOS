import { AlertTriangle, Calendar as CalendarIcon } from 'lucide-react'
import { CalendarEvent } from '../../types/calendar'
import DayColumn from './DayColumn'

interface Props {
  selectedDate: Date
  events: CalendarEvent[]
  loading: boolean
  error: string | null
  onSelectDate: (date: Date) => void
  onSelectEvent: (event: CalendarEvent) => void
  onRetry?: () => void
}

const HOURS = Array.from({ length: 16 }, (_, i) => 6 + i)

function getWeekDays(selectedDate: Date): Date[] {
  const start = new Date(
    selectedDate.getFullYear(),
    selectedDate.getMonth(),
    selectedDate.getDate() - selectedDate.getDay()
  )
  return Array.from({ length: 7 }, (_, i) => {
    return new Date(start.getFullYear(), start.getMonth(), start.getDate() + i)
  })
}

function isSameLocalDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

export default function WeeklyCalendarView({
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
      <div className="bg-white rounded-xl border border-slate-200 p-4 animate-pulse space-y-3">
        <div className="grid grid-cols-7 gap-2">
          {Array.from({ length: 7 }).map((_, idx) => (
            <div key={idx} className="h-12 bg-slate-200 rounded-lg" />
          ))}
        </div>
        <div className="h-80 bg-slate-100 rounded-lg" />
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

  const weekDays = getWeekDays(selectedDate)
  const today = new Date()
  const weekEvents = events.filter((event) => {
    const d = new Date(event.startDatetime)
    return weekDays.some((wd) => isSameLocalDay(wd, d))
  })

  return (
    <div className="space-y-3">
      {weekEvents.length === 0 && (
        <div className="bg-white border border-dashed border-slate-300 rounded-xl p-4 flex items-center gap-3 text-slate-600 text-sm">
          <CalendarIcon className="w-5 h-5 text-slate-400 shrink-0" />
          <span>No hay eventos programados para esta semana.</span>
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
        <div className="flex min-w-[820px]">
          <div className="w-14 shrink-0 border-r border-slate-200 bg-slate-50">
            <div className="h-[57px] border-b border-slate-200" />
            {HOURS.map((hour) => (
              <div
                key={hour}
                className="h-10 pr-2 flex items-start justify-end text-[11px] font-medium text-slate-400"
              >
                {String(hour).padStart(2, '0')}:00
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 flex-1">
            {weekDays.map((day) => {
              const dayEvents = weekEvents.filter((e) =>
                isSameLocalDay(new Date(e.startDatetime), day)
              )
              return (
                <DayColumn
                  key={day.toISOString()}
                  date={day}
                  events={dayEvents}
                  isToday={isSameLocalDay(day, today)}
                  isSelected={isSameLocalDay(day, selectedDate)}
                  onSelectDate={onSelectDate}
                  onSelectEvent={onSelectEvent}
                />
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
