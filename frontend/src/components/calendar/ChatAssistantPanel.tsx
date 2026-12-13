import { FormEvent, useState } from 'react'
import { Bot, Send } from 'lucide-react'
import { parseCommand } from '../../services/chatService'
import { CalendarEvent, ChatMessageItem } from '../../types/calendar'
import ChatMessage from './ChatMessage'

interface Props {
  onCreateEvent: (
    event: Omit<CalendarEvent, 'id' | 'createdAt' | 'updatedAt' | 'yearMonth'>
  ) => Promise<CalendarEvent>
}

export default function ChatAssistantPanel({ onCreateEvent }: Props) {
  const [input, setInput] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [messages, setMessages] = useState<ChatMessageItem[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text: 'Hola. Escribe un comando en español para agendar un evento, por ejemplo: "mañana a las 3pm clases de programación" o "viernes en la tarde gimnasio".',
      timestamp: new Date().toISOString(),
    },
  ])

  const appendMessage = (msg: Omit<ChatMessageItem, 'id' | 'timestamp'>) => {
    setMessages((prev) => [
      ...prev,
      {
        ...msg,
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
      },
    ])
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const trimmed = input.trim()
    if (!trimmed || submitting) return

    appendMessage({ sender: 'user', text: trimmed })
    setInput('')

    const parsed = parseCommand(trimmed)
    if (!parsed.success) {
      appendMessage({
        sender: 'assistant',
        text: parsed.message,
        isError: true,
      })
      return
    }

    setSubmitting(true)
    try {
      await onCreateEvent({
        title: parsed.title,
        startDatetime: parsed.startDatetime,
        endDatetime: parsed.endDatetime,
        eventType: parsed.eventType,
      })

      appendMessage({
        sender: 'assistant',
        text: `Evento creado: "${parsed.title}" el ${parsed.date} de ${parsed.startTime} a ${parsed.endTime} (${parsed.eventType}).`,
      })
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Error al guardar el evento en el calendario.'
      appendMessage({
        sender: 'assistant',
        text: msg,
        isError: true,
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <aside className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col h-[520px] lg:h-[680px]">
      <div className="px-4 py-3 border-b border-slate-200 flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
          <Bot className="w-4 h-4" />
        </div>
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Asistente de Agenda</h2>
          <p className="text-xs text-slate-500">Lenguaje natural en español</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((msg) => (
          <ChatMessage key={msg.id} message={msg} />
        ))}
      </div>

      <form onSubmit={handleSubmit} className="p-3 border-t border-slate-200 flex items-center gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder='Ej. "mañana a las 3pm clases de programación"'
          aria-label="Comando para agendar evento"
          className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <button
          type="submit"
          disabled={submitting || !input.trim()}
          aria-label="Enviar comando"
          className="p-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-lg transition-colors shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </aside>
  )
}
