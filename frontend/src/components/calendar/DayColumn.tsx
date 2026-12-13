import { CalendarEvent } from '../../types/calendar'
import EventBlock from './EventBlock'

interface Props {
  date: Date
  events: CalendarEvent[]
  isToday: boolean
  isSelected: boolean
  onSelectDate: (date: Date) => void
  onSelectEvent: (event: CalendarEvent) => void
}

const START_HOUR = 6
const END_HOUR = 22
const TOTAL_MINUTES = (END_HOUR - START_HOUR) * 60
const HOURS = Array.from({ length: END_HOUR - START_HOUR }, (_, i) => START_HOUR + i)

const DAY_NAMES = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']

function computeOffsets(event: CalendarEvent): { topPercent: number; heightPercent: number } {
  const start = new Date(event.startDatetime)
  const end = new Date(event.endDatetime)

  const startMinutes = start.getHours() * 60 + start.getMinutes() - START_HOUR * 60
  const endMinutes = end.getHours() * 60 + end.getMinutes() - START_HOUR * 60

  const clampedStart = Math.max(0, Math.min(TOTAL_MINUTES - 30, startMinutes))
  const clampedEnd = Math.max(clampedStart + 30, Math.min(TOTAL_MINUTES, endMinutes))

  return {
    topPercent: (clampedStart / TOTAL_MINUTES) * 100,
    heightPercent: ((clampedEnd - clampedStart) / TOTAL_MINUTES) * 100,
  }
}

export default function DayColumn({
  date,
  events,
  isToday,
  isSelected,
  onSelectDate,
  onSelectEvent,
}: Props) {
  return (
    <div className="flex flex-col min-w-[110px] border-l border-slate-200 first:border-l-0">
      <button
        type="button"
        onClick={() => onSelectDate(date)}
        className={`py-2 px-2 text-center border-b border-slate-200 transition-colors ${
          isSelected
            ? 'bg-indigo-50 text-indigo-700'
            : 'bg-slate-50 hover:bg-slate-100 text-slate-700'
        }`}
      >
        <div className="text-xs font-medium uppercase">{DAY_NAMES[date.getDay()]}</div>
        <div
          className={`mt-0.5 inline-flex items-center justify-center w-7 h-7 rounded-full text-sm font-bold ${
            isToday ? 'bg-indigo-600 text-white' : 'text-slate-900'
          }`}
        >
          {date.getDate()}
        </div>
      </button>

      <div className="relative h-[640px] bg-white">
        {HOURS.map((hour) => (
          <div
            key={hour}
            className="h-10 border-b border-slate-100"
            aria-hidden="true"
          />
        ))}

        {events.map((event) => {
          const { topPercent, heightPercent } = computeOffsets(event)
          return (
            <EventBlock
              key={event.id ?? `${event.title}-${event.startDatetime}`}
              event={event}
              topPercent={topPercent}
              heightPercent={heightPercent}
              onSelect={onSelectEvent}
            />
          )
        })}
      </div>
    </div>
  )
}
