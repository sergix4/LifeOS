import { CalendarEvent, EventType } from '../../types/calendar'

interface Props {
  event: CalendarEvent
  onSelect: (event: CalendarEvent) => void
}

const CHIP_STYLES: Record<EventType, string> = {
  Estudiantil: 'bg-indigo-100 text-indigo-800 border-indigo-200 hover:bg-indigo-200',
  Trabajo: 'bg-blue-100 text-blue-800 border-blue-200 hover:bg-blue-200',
  Personal: 'bg-slate-200 text-slate-800 border-slate-300 hover:bg-slate-300',
}

export default function EventChip({ event, onSelect }: Props) {
  const start = new Date(event.startDatetime)
  const hhmm = `${String(start.getHours()).padStart(2, '0')}:${String(start.getMinutes()).padStart(2, '0')}`

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        onSelect(event)
      }}
      className={`w-full text-left px-1.5 py-0.5 rounded border text-[11px] font-medium truncate transition-colors ${
        CHIP_STYLES[event.eventType]
      }`}
      title={`${hhmm} ${event.title}`}
    >
      <span className="opacity-75 mr-1">{hhmm}</span>
      {event.title}
    </button>
  )
}
