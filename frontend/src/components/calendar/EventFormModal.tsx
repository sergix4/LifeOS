import { FormEvent, useEffect, useState } from 'react'
import { Trash2, X } from 'lucide-react'
import { CalendarEvent, EventType } from '../../types/calendar'

interface Props {
  isOpen: boolean
  initialEvent: CalendarEvent | null
  defaultDate: Date
  onClose: () => void
  onSave: (
    event: Omit<CalendarEvent, 'id' | 'createdAt' | 'updatedAt' | 'yearMonth'>,
    existingId?: string
  ) => Promise<void>
  onDelete: (id: string) => Promise<void>
}

interface FormErrors {
  title?: string
  startDatetime?: string
  endDatetime?: string
  eventType?: string
}

function toDatetimeLocalValue(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  const hh = String(date.getHours()).padStart(2, '0')
  const mm = String(date.getMinutes()).padStart(2, '0')
  return `${y}-${m}-${d}T${hh}:${mm}`
}

export default function EventFormModal({
  isOpen,
  initialEvent,
  defaultDate,
  onClose,
  onSave,
  onDelete,
}: Props) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [startDatetime, setStartDatetime] = useState('')
  const [endDatetime, setEndDatetime] = useState('')
  const [eventType, setEventType] = useState<EventType>('Personal')
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!isOpen) return
    setErrors({})

    if (initialEvent) {
      setTitle(initialEvent.title)
      setDescription(initialEvent.description || '')
      setStartDatetime(toDatetimeLocalValue(new Date(initialEvent.startDatetime)))
      setEndDatetime(toDatetimeLocalValue(new Date(initialEvent.endDatetime)))
      setEventType(initialEvent.eventType)
    } else {
      const start = new Date(
        defaultDate.getFullYear(),
        defaultDate.getMonth(),
        defaultDate.getDate(),
        9,
        0
      )
      const end = new Date(
        defaultDate.getFullYear(),
        defaultDate.getMonth(),
        defaultDate.getDate(),
        10,
        0
      )
      setTitle('')
      setDescription('')
      setStartDatetime(toDatetimeLocalValue(start))
      setEndDatetime(toDatetimeLocalValue(end))
      setEventType('Personal')
    }
  }, [isOpen, initialEvent, defaultDate])

  if (!isOpen) return null

  const validate = (): boolean => {
    const nextErrors: FormErrors = {}

    if (!title.trim()) {
      nextErrors.title = 'El título es obligatorio'
    }

    if (!startDatetime) {
      nextErrors.startDatetime = 'La fecha y hora de inicio son obligatorias'
    }

    if (!endDatetime) {
      nextErrors.endDatetime = 'La fecha y hora de fin son obligatorias'
    }

    if (startDatetime && endDatetime) {
      const startMs = new Date(startDatetime).getTime()
      const endMs = new Date(endDatetime).getTime()
      if (Number.isNaN(startMs)) {
        nextErrors.startDatetime = 'Fecha de inicio inválida'
      } else if (Number.isNaN(endMs)) {
        nextErrors.endDatetime = 'Fecha de fin inválida'
      } else if (endMs <= startMs) {
        nextErrors.endDatetime = 'La fecha y hora de fin deben ser posteriores al inicio'
      }
    }

    if (!['Personal', 'Estudiantil', 'Trabajo'].includes(eventType)) {
      nextErrors.eventType = 'Selecciona un tipo de evento válido'
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!validate()) return

    setSubmitting(true)
    try {
      await onSave(
        {
          title: title.trim(),
          description: description.trim() || undefined,
          startDatetime: new Date(startDatetime).toISOString(),
          endDatetime: new Date(endDatetime).toISOString(),
          eventType,
        },
        initialEvent?.id
      )
      onClose()
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteClick = async () => {
    if (!initialEvent?.id) return
    setSubmitting(true)
    try {
      await onDelete(initialEvent.id)
      onClose()
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="event-modal-title"
    >
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-lg overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h2 id="event-modal-title" className="text-lg font-semibold text-slate-900">
            {initialEvent ? 'Editar Evento' : 'Nuevo Evento'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal"
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="p-6 space-y-4">
          <div>
            <label htmlFor="event-title" className="block text-sm font-medium text-slate-700 mb-1">
              Título <span className="text-red-600">*</span>
            </label>
            <input
              id="event-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej. Clase de algoritmos"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            {errors.title && <p className="mt-1 text-xs text-red-600">{errors.title}</p>}
          </div>

          <div>
            <label htmlFor="event-type" className="block text-sm font-medium text-slate-700 mb-1">
              Tipo de evento <span className="text-red-600">*</span>
            </label>
            <select
              id="event-type"
              value={eventType}
              onChange={(e) => setEventType(e.target.value as EventType)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="Estudiantil">Estudiantil</option>
              <option value="Trabajo">Trabajo</option>
              <option value="Personal">Personal</option>
            </select>
            {errors.eventType && <p className="mt-1 text-xs text-red-600">{errors.eventType}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="event-start" className="block text-sm font-medium text-slate-700 mb-1">
                Inicio <span className="text-red-600">*</span>
              </label>
              <input
                id="event-start"
                type="datetime-local"
                value={startDatetime}
                onChange={(e) => setStartDatetime(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              {errors.startDatetime && (
                <p className="mt-1 text-xs text-red-600">{errors.startDatetime}</p>
              )}
            </div>

            <div>
              <label htmlFor="event-end" className="block text-sm font-medium text-slate-700 mb-1">
                Fin <span className="text-red-600">*</span>
              </label>
              <input
                id="event-end"
                type="datetime-local"
                value={endDatetime}
                onChange={(e) => setEndDatetime(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              {errors.endDatetime && (
                <p className="mt-1 text-xs text-red-600">{errors.endDatetime}</p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="event-desc" className="block text-sm font-medium text-slate-700 mb-1">
              Descripción (opcional)
            </label>
            <textarea
              id="event-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            {initialEvent?.id ? (
              <button
                type="button"
                onClick={handleDeleteClick}
                disabled={submitting}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                Eliminar
              </button>
            ) : (
              <div />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 rounded-lg transition-colors"
              >
                {submitting ? 'Guardando...' : initialEvent ? 'Guardar cambios' : 'Crear evento'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
