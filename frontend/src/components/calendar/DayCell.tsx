import { CalendarEvent } from '../../types/calendar'
import EventChip from './EventChip'

interface Props {
  date: Date
  isCurrentMonth: boolean
  isToday: boolean
  isSelected: boolean
  events: CalendarEvent[]
  onSelectDate: (date: Date) => void
  onSelectEvent: (event: CalendarEvent) => void
}

export default function DayCell({
  date,
  isCurrentMonth,
  isToday,
  isSelected,
  events,
  onSelectDate,
  onSelectEvent,
}: Props) {
  return (
    <div
      onClick={() => onSelectDate(date)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onSelectDate(date)
        }
      }}
      className={`min-h-[96px] p-1.5 border-b border-r border-slate-200 cursor-pointer transition-colors ${
        !isCurrentMonth ? 'bg-slate-50/70 text-slate-400' : 'bg-white'
      } ${isSelected ? 'ring-2 ring-inset ring-indigo-500 bg-indigo-50/30' : 'hover:bg-slate-50'}`}
    >
      <div className="flex items-center justify-between mb-1">
        <span
          className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-semibold ${
            isToday
              ? 'bg-indigo-600 text-white'
              : isCurrentMonth
                ? 'text-slate-800'
                : 'text-slate-400'
          }`}
        >
          {date.getDate()}
        </span>
        {events.length > 3 && (
          <span className="text-[10px] font-medium text-slate-500">+{events.length - 3}</span>
        )}
      </div>

      <div className="space-y-1">
        {events.slice(0, 3).map((event) => (
          <EventChip
            key={event.id ?? `${event.title}-${event.startDatetime}`}
            event={event}
            onSelect={onSelectEvent}
          />
        ))}
      </div>
    </div>
  )
}
