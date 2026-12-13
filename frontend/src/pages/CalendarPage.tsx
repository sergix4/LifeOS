import { useCallback, useEffect, useState } from 'react'
import CalendarHeader, { CalendarViewMode } from '../components/calendar/CalendarHeader'
import ChatAssistantPanel from '../components/calendar/ChatAssistantPanel'
import EventFormModal from '../components/calendar/EventFormModal'
import MonthlyCalendarView from '../components/calendar/MonthlyCalendarView'
import WeeklyCalendarView from '../components/calendar/WeeklyCalendarView'
import { createEvent, deleteEvent, getEvents, updateEvent } from '../services/calendarService'
import { CalendarEvent } from '../types/calendar'

interface Props {}

export default function CalendarPage(_props: Props) {
  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [viewMode, setViewMode] = useState<CalendarViewMode>('weekly')
  const [selectedDate, setSelectedDate] = useState<Date>(() => new Date())
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null)

  const loadEvents = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const fetched = await getEvents()
      setEvents(fetched)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error al cargar los eventos'
      setError(message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadEvents()
  }, [loadEvents])

  const handleNavigate = (direction: -1 | 1) => {
    setSelectedDate((prev) => {
      if (viewMode === 'weekly') {
        return new Date(prev.getFullYear(), prev.getMonth(), prev.getDate() + direction * 7)
      }
      return new Date(prev.getFullYear(), prev.getMonth() + direction, 1)
    })
  }

  const handleCreateFromChat = async (
    payload: Omit<CalendarEvent, 'id' | 'createdAt' | 'updatedAt' | 'yearMonth'>
  ): Promise<CalendarEvent> => {
    const created = await createEvent(payload)
    setEvents((prev) => [...prev, created])
    setSelectedDate(new Date(created.startDatetime))
    return created
  }

  const handleSaveModal = async (
    payload: Omit<CalendarEvent, 'id' | 'createdAt' | 'updatedAt' | 'yearMonth'>,
    existingId?: string
  ) => {
    if (existingId && editingEvent) {
      const updated = await updateEvent({
        ...editingEvent,
        ...payload,
        id: existingId,
      })
      setEvents((prev) => prev.map((e) => (e.id === updated.id ? updated : e)))
    } else {
      const created = await createEvent(payload)
      setEvents((prev) => [...prev, created])
    }
  }

  const handleDeleteEvent = async (id: string) => {
    await deleteEvent(id)
    setEvents((prev) => prev.filter((e) => e.id !== id))
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Calendario &amp; Asistente</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Organiza tus horarios y agenda eventos con lenguaje natural
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-indigo-500" />
            Estudiantil
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-blue-500" />
            Trabajo
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-slate-500" />
            Personal
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 space-y-4">
          <CalendarHeader
            viewMode={viewMode}
            selectedDate={selectedDate}
            onChangeViewMode={setViewMode}
            onNavigatePrev={() => handleNavigate(-1)}
            onNavigateNext={() => handleNavigate(1)}
            onNavigateToday={() => setSelectedDate(new Date())}
            onOpenNewEvent={() => {
              setEditingEvent(null)
              setIsModalOpen(true)
            }}
          />

          {viewMode === 'weekly' ? (
            <WeeklyCalendarView
              selectedDate={selectedDate}
              events={events}
              loading={loading}
              error={error}
              onSelectDate={setSelectedDate}
              onSelectEvent={(evt) => {
                setEditingEvent(evt)
                setIsModalOpen(true)
              }}
              onRetry={loadEvents}
            />
          ) : (
            <MonthlyCalendarView
              selectedDate={selectedDate}
              events={events}
              loading={loading}
              error={error}
              onSelectDate={setSelectedDate}
              onSelectEvent={(evt) => {
                setEditingEvent(evt)
                setIsModalOpen(true)
              }}
              onRetry={loadEvents}
            />
          )}
        </div>

        <div className="lg:col-span-1">
          <ChatAssistantPanel onCreateEvent={handleCreateFromChat} />
        </div>
      </div>

      <EventFormModal
        isOpen={isModalOpen}
        initialEvent={editingEvent}
        defaultDate={selectedDate}
        onClose={() => {
          setIsModalOpen(false)
          setEditingEvent(null)
        }}
        onSave={handleSaveModal}
        onDelete={handleDeleteEvent}
      />
    </div>
  )
}
