import { BookOpen, Briefcase, Calendar, CheckSquare, Square, Trash2, User } from 'lucide-react'
import { Task, TaskType } from '../../types/tasks'

interface Props {
  task: Task
  onToggleComplete: (task: Task) => void
  onDelete: (id: string) => void
}

const TYPE_STYLES: Record<TaskType, { badge: string; label: string }> = {
  Estudio: {
    badge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    label: 'Estudio',
  },
  Trabajo: {
    badge: 'bg-blue-50 text-blue-700 border-blue-200',
    label: 'Trabajo',
  },
  Personal: {
    badge: 'bg-slate-100 text-slate-700 border-slate-200',
    label: 'Personal',
  },
}

function TypeIcon({ taskType }: { taskType: TaskType }) {
  if (taskType === 'Estudio') return <BookOpen className="w-3.5 h-3.5" />
  if (taskType === 'Trabajo') return <Briefcase className="w-3.5 h-3.5" />
  return <User className="w-3.5 h-3.5" />
}

export default function TaskCard({ task, onToggleComplete, onDelete }: Props) {
  const typeStyle = TYPE_STYLES[task.taskType]
  const urgency = task.urgency ?? 1
  const priority = task.priority ?? 0

  return (
    <article
      className={`bg-white rounded-xl border p-4 shadow-sm transition-all ${
        task.completed
          ? 'border-slate-200 bg-slate-50/80 opacity-75'
          : 'border-slate-200 hover:border-indigo-300'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0 flex-1">
          <button
            type="button"
            onClick={() => onToggleComplete(task)}
            aria-label={task.completed ? 'Marcar como pendiente' : 'Marcar como completada'}
            className="mt-0.5 text-slate-400 hover:text-indigo-600 transition-colors shrink-0"
          >
            {task.completed ? (
              <CheckSquare className="w-5 h-5 text-green-600" />
            ) : (
              <Square className="w-5 h-5" />
            )}
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3
                className={`text-base font-semibold break-words ${
                  task.completed ? 'line-through text-slate-500' : 'text-slate-900'
                }`}
              >
                {task.title}
              </h3>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border ${typeStyle.badge}`}
              >
                <TypeIcon taskType={task.taskType} />
                {typeStyle.label}
              </span>
            </div>

            {task.description && (
              <p className="mt-1 text-sm text-slate-600 break-words">{task.description}</p>
            )}

            <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1 bg-slate-100 px-2.5 py-1 rounded-md">
                <Calendar className="w-3.5 h-3.5 text-slate-500" />
                Entrega: <strong className="text-slate-800">{task.dueDate}</strong>
              </span>
              <span className="bg-slate-100 px-2.5 py-1 rounded-md">
                Complejidad: <strong className="text-slate-800">{task.complexity}/10</strong>
              </span>
              <span className="bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-1 rounded-md">
                Urgencia: <strong>{urgency}/10</strong>
              </span>
              <span className="bg-indigo-50 text-indigo-800 border border-indigo-200 px-2.5 py-1 rounded-md">
                Prioridad: <strong>{priority.toFixed(1)}</strong>
              </span>
            </div>
          </div>
        </div>

        {task.id && (
          <button
            type="button"
            onClick={() => onDelete(task.id as string)}
            aria-label={`Eliminar tarea ${task.title}`}
            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors shrink-0"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>
    </article>
  )
}
