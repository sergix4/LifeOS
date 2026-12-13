import { Check, Pencil, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Exercise } from '../../types/sports'

interface Props {
  exercise: Exercise
  index: number
  onUpdate: (index: number, updated: Exercise) => void
  onDelete: (index: number) => void
}

export default function ExerciseRow({ exercise, index, onUpdate, onDelete }: Props) {
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(exercise.name)
  const [sets, setSets] = useState(String(exercise.sets))
  const [reps, setReps] = useState(String(exercise.reps))

  const handleSaveInline = () => {
    const parsedSets = Number(sets)
    const parsedReps = Number(reps)
    onUpdate(index, {
      name: name.trim(),
      sets: Number.isInteger(parsedSets) && parsedSets >= 1 ? parsedSets : 1,
      reps: Number.isInteger(parsedReps) && parsedReps >= 1 ? parsedReps : 1,
    })
    setEditing(false)
  }

  if (editing) {
    return (
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nombre del ejercicio"
          aria-label="Nombre del ejercicio"
          className="flex-1 rounded-md border border-slate-300 px-2.5 py-1.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <div className="flex items-center gap-2">
          <label className="flex items-center gap-1 text-xs text-slate-600">
            Series
            <input
              type="number"
              min={1}
              step={1}
              value={sets}
              onChange={(e) => setSets(e.target.value)}
              className="w-16 rounded-md border border-slate-300 px-2 py-1.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </label>
          <label className="flex items-center gap-1 text-xs text-slate-600">
            Reps
            <input
              type="number"
              min={1}
              step={1}
              value={reps}
              onChange={(e) => setReps(e.target.value)}
              className="w-16 rounded-md border border-slate-300 px-2 py-1.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </label>
          <button
            type="button"
            onClick={handleSaveInline}
            aria-label="Guardar ejercicio"
            className="p-1.5 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
          >
            <Check className="w-4 h-4" />
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex items-center justify-between gap-2 bg-white px-3 py-2 rounded-lg border border-slate-200">
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-slate-800 truncate">
          {exercise.name || <span className="text-slate-400 italic">Sin nombre</span>}
        </p>
        <p className="text-xs text-slate-500">
          {exercise.sets} series × {exercise.reps} repeticiones
        </p>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          onClick={() => {
            setName(exercise.name)
            setSets(String(exercise.sets))
            setReps(String(exercise.reps))
            setEditing(true)
          }}
          aria-label={`Editar ${exercise.name}`}
          className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md"
        >
          <Pencil className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => onDelete(index)}
          aria-label={`Eliminar ${exercise.name}`}
          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
