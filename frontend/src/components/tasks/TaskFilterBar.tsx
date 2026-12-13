import { Filter } from 'lucide-react'
import { TaskFilters, TaskType } from '../../types/tasks'

interface Props {
  filters: TaskFilters
  onChangeFilters: (filters: TaskFilters) => void
}

const TYPE_OPTIONS: Array<{ value: TaskType | 'All'; label: string }> = [
  { value: 'All', label: 'Todas' },
  { value: 'Estudio', label: 'Estudio' },
  { value: 'Personal', label: 'Personal' },
  { value: 'Trabajo', label: 'Trabajo' },
]

const STATUS_OPTIONS: Array<{ value: boolean | null; label: string }> = [
  { value: null, label: 'Todas' },
  { value: false, label: 'Pendientes' },
  { value: true, label: 'Completadas' },
]

export default function TaskFilterBar({ filters, onChangeFilters }: Props) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white rounded-xl border border-slate-200 p-3 shadow-sm">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 mr-1">
          <Filter className="w-3.5 h-3.5" />
          Tipo:
        </span>
        {TYPE_OPTIONS.map((opt) => {
          const isActive = filters.type === opt.value
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChangeFilters({ ...filters, type: opt.value })}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                isActive
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {opt.label}
            </button>
          )
        })}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-xs font-medium text-slate-500 mr-1">Estado:</span>
        {STATUS_OPTIONS.map((opt) => {
          const isActive = filters.completed === opt.value
          return (
            <button
              key={String(opt.value)}
              type="button"
              onClick={() => onChangeFilters({ ...filters, completed: opt.value })}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                isActive
                  ? 'bg-slate-800 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {opt.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
