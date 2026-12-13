import { useCallback, useEffect, useMemo, useState } from 'react'
import { Plus } from 'lucide-react'
import TaskFilterBar from '../components/tasks/TaskFilterBar'
import TaskFormModal from '../components/tasks/TaskFormModal'
import TaskList from '../components/tasks/TaskList'
import WeightConfigPanel from '../components/tasks/WeightConfigPanel'
import {
  createTask,
  deleteTask,
  enrichAndSortTasks,
  getTasks,
  getWeightConfig,
  setWeightConfig,
  updateTask,
} from '../services/taskService'
import { Task, TaskFilters, WeightConfig } from '../types/tasks'

interface Props {}

export default function TasksPage(_props: Props) {
  const [tasks, setTasks] = useState<Task[]>([])
  const [weights, setWeights] = useState<WeightConfig>(() => getWeightConfig())
  const [filters, setFilters] = useState<TaskFilters>({ type: 'All', completed: null })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const loadTasks = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const fetched = await getTasks()
      setTasks(fetched)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error al cargar las tareas'
      setError(message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadTasks()
  }, [loadTasks])

  const handleWeightsChange = (nextWeights: WeightConfig) => {
    const saved = setWeightConfig(nextWeights)
    setWeights(saved)
    setTasks((prev) => enrichAndSortTasks(prev, saved))
  }

  const handleCreateTask = async (
    newTask: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'urgency' | 'priority'>
  ) => {
    const created = await createTask(newTask)
    setTasks((prev) => enrichAndSortTasks([...prev, created], weights))
  }

  const handleToggleComplete = async (task: Task) => {
    try {
      const updated = await updateTask({ ...task, completed: !task.completed })
      setTasks((prev) =>
        enrichAndSortTasks(
          prev.map((item) => (item.id === updated.id ? updated : item)),
          weights
        )
      )
    } catch (err) {
      const message = err instanceof Error ? err.message : 'No se pudo actualizar la tarea'
      setError(message)
    }
  }

  const handleDeleteTask = async (id: string) => {
    try {
      await deleteTask(id)
      setTasks((prev) => prev.filter((item) => item.id !== id))
    } catch (err) {
      const message = err instanceof Error ? err.message : 'No se pudo eliminar la tarea'
      setError(message)
    }
  }

  const filteredTasks = useMemo(() => {
    const weighted = enrichAndSortTasks(tasks, weights)
    return weighted.filter((task) => {
      if (filters.type !== 'All' && task.taskType !== filters.type) return false
      if (filters.completed !== null && task.completed !== filters.completed) return false
      return true
    })
  }, [tasks, weights, filters])

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Gestión de Tareas</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Ordenadas automáticamente por prioridad según complejidad y urgencia
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl shadow-sm transition-colors"
        >
          <Plus className="w-4 h-4" />
          Nueva Tarea
        </button>
      </div>

      <WeightConfigPanel weights={weights} onChangeWeights={handleWeightsChange} />

      <TaskFilterBar filters={filters} onChangeFilters={setFilters} />

      <TaskList
        tasks={filteredTasks}
        loading={loading}
        error={error}
        onToggleComplete={handleToggleComplete}
        onDelete={handleDeleteTask}
        onRetry={loadTasks}
      />

      <TaskFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateTask}
      />
    </div>
  )
}
