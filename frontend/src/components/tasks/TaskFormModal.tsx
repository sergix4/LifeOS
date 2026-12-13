import { FormEvent, useState } from 'react'
import { X } from 'lucide-react'
import { Task, TaskType } from '../../types/tasks'

interface Props {
  isOpen: boolean
  onClose: () => void
  onSubmit: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'urgency' | 'priority'>) => Promise<void>
}

interface FormErrors {
  title?: string
  taskType?: string
  dueDate?: string
  complexity?: string
}

function getTodayDateString(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export default function TaskFormModal({ isOpen, onClose, onSubmit }: Props) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [taskType, setTaskType] = useState<TaskType | ''>('Estudio')
  const [dueDate, setDueDate] = useState(getTodayDateString())
  const [complexityInput, setComplexityInput] = useState('5')
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitting, setSubmitting] = useState(false)

  if (!isOpen) return null

  const validate = (): boolean => {
    const nextErrors: FormErrors = {}

    if (!title.trim()) {
      nextErrors.title = 'El título es obligatorio'
    }

    if (!taskType || !['Estudio', 'Personal', 'Trabajo'].includes(taskType)) {
      nextErrors.taskType = 'Selecciona un tipo de tarea'
    }

    if (!dueDate) {
      nextErrors.dueDate = 'La fecha límite es obligatoria'
    }

    const parsedComplexity = Number(complexityInput)
    if (
      !complexityInput.trim() ||
      !Number.isInteger(parsedComplexity) ||
      parsedComplexity < 1 ||
      parsedComplexity > 10
    ) {
      nextErrors.complexity = 'La complejidad debe ser un número entero entre 1 y 10'
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!validate() || !taskType) return

    setSubmitting(true)
    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim() || undefined,
        taskType,
        dueDate,
        complexity: Number(complexityInput),
        completed: false,
      })
      setTitle('')
      setDescription('')
      setTaskType('Estudio')
      setDueDate(getTodayDateString())
      setComplexityInput('5')
      setErrors({})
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
      aria-labelledby="task-modal-title"
    >
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-lg overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h2 id="task-modal-title" className="text-lg font-semibold text-slate-900">
            Nueva Tarea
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
            <label htmlFor="task-title" className="block text-sm font-medium text-slate-700 mb-1">
              Título <span className="text-red-600">*</span>
            </label>
            <input
              id="task-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej. Entregar informe de proyecto"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            {errors.title && <p className="mt-1 text-xs text-red-600">{errors.title}</p>}
          </div>

          <div>
            <label htmlFor="task-desc" className="block text-sm font-medium text-slate-700 mb-1">
              Descripción (opcional)
            </label>
            <textarea
              id="task-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detalles adicionales..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="task-type" className="block text-sm font-medium text-slate-700 mb-1">
                Tipo <span className="text-red-600">*</span>
              </label>
              <select
                id="task-type"
                value={taskType}
                onChange={(e) => setTaskType(e.target.value as TaskType)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="Estudio">Estudio</option>
                <option value="Personal">Personal</option>
                <option value="Trabajo">Trabajo</option>
              </select>
              {errors.taskType && <p className="mt-1 text-xs text-red-600">{errors.taskType}</p>}
            </div>

            <div>
              <label htmlFor="task-due" className="block text-sm font-medium text-slate-700 mb-1">
                Fecha límite <span className="text-red-600">*</span>
              </label>
              <input
                id="task-due"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              {errors.dueDate && <p className="mt-1 text-xs text-red-600">{errors.dueDate}</p>}
            </div>
          </div>

          <div>
            <label htmlFor="task-complexity" className="block text-sm font-medium text-slate-700 mb-1">
              Complejidad (1–10) <span className="text-red-600">*</span>
            </label>
            <input
              id="task-complexity"
              type="number"
              min={1}
              max={10}
              step={1}
              value={complexityInput}
              onChange={(e) => setComplexityInput(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            {errors.complexity && <p className="mt-1 text-xs text-red-600">{errors.complexity}</p>}
          </div>

          <div className="flex justify-end gap-2 pt-2">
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
              {submitting ? 'Guardando...' : 'Crear Tarea'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
