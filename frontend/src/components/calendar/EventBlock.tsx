import { BookOpen, Briefcase, Clock, User } from 'lucide-react'
import { CalendarEvent, EventType } from '../../types/calendar'

interface Props {
  event: CalendarEvent
  topPercent?: number
  heightPercent?: number
  onSelect: (event: CalendarEvent) => void
}

const EVENT_COLORS: Record<EventType, string> = {
  Estudiantil: 'bg-indigo-100 border-indigo-400 text-indigo-900 hover:bg-indigo-200',
  Trabajo: 'bg-blue-100 border-blue-400 text-blue-900 hover:bg-blue-200',
  Personal: 'bg-slate-100 border-slate-400 text-slate-900 hover:bg-slate-200',
}

function EventTypeIcon({ eventType }: { eventType: EventType }) {
  if (eventType === 'Estudiantil') return <BookOpen className="w-3 h-3 shrink-0" />
  if (eventType === 'Trabajo') return <Briefcase className="w-3 h-3 shrink-0" />
  return <User className="w-3 h-3 shrink-0" />
}

function formatTimeRange(startIso: string, endIso: string): string {
  const fmt = new Intl.DateTimeFormat('es-CO', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
  return `${fmt.format(new Date(startIso))} – ${fmt.format(new Date(endIso))}`
}

export default function EventBlock({ event, topPercent, heightPercent, onSelect }: Props) {
  const positioned = topPercent !== undefined && heightPercent !== undefined

  return (
    <button
      type="button"
      onClick={() => onSelect(event)}
      style={
        positioned
          ? { top: `${topPercent}%`, height: `${Math.max(heightPercent, 5)}%` }
          : undefined
      }
      className={`${
        positioned ? 'absolute left-1 right-1 z-10' : 'w-full'
      } text-left rounded-lg border-l-4 px-2 py-1 text-xs shadow-sm transition-colors overflow-hidden ${
        EVENT_COLORS[event.eventType]
      }`}
    >
      <div className="flex items-center gap-1 font-semibold truncate">
        <EventTypeIcon eventType={event.eventType} />
        <span className="truncate">{event.title}</span>
      </div>
      <div className="flex items-center gap-1 text-[11px] opacity-80 truncate">
        <Clock className="w-2.5 h-2.5 shrink-0" />
        <span>{formatTimeRange(event.startDatetime, event.endDatetime)}</span>
      </div>
    </button>
  )
}
