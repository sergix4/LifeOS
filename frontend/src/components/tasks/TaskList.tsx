import { AlertTriangle, CheckCircle2 } from 'lucide-react'
import { Task } from '../../types/tasks'
import TaskCard from './TaskCard'

interface Props {
  tasks: Task[]
  loading: boolean
  error: string | null
  onToggleComplete: (task: Task) => void
  onDelete: (id: string) => void
  onRetry?: () => void
}

export default function TaskList({
  tasks,
  loading,
  error,
  onToggleComplete,
  onDelete,
  onRetry,
}: Props) {
  if (loading) {
    return (
      <div className="space-y-3" aria-busy="true" aria-label="Cargando tareas">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="bg-white rounded-xl border border-slate-200 p-4 animate-pulse space-y-3"
          >
            <div className="h-5 bg-slate-200 rounded w-1/3" />
            <div className="h-4 bg-slate-100 rounded w-2/3" />
            <div className="flex gap-2">
              <div className="h-6 bg-slate-100 rounded w-24" />
              <div className="h-6 bg-slate-100 rounded w-24" />
            </div>
          </div>
        ))}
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
            className="px-3 py-1.5 text-xs font-semibold bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            Reintentar
          </button>
        )}
      </div>
    )
  }

  if (tasks.length === 0) {
    return (
      <div className="bg-white border border-dashed border-slate-300 rounded-xl p-10 text-center">
        <CheckCircle2 className="w-10 h-10 text-slate-300 mx-auto mb-3" />
        <p className="text-slate-700 font-medium">No hay tareas para mostrar</p>
        <p className="text-sm text-slate-500 mt-1">
          Crea una nueva tarea o ajusta los filtros activos.
        </p>
      </div>
    )
  }

  const sortedTasks = [...tasks].sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0))

  return (
    <div className="space-y-3">
      {sortedTasks.map((task) => (
        <TaskCard
          key={task.id ?? `${task.title}-${task.dueDate}`}
          task={task}
          onToggleComplete={onToggleComplete}
          onDelete={onDelete}
        />
      ))}
    </div>
  )
}
