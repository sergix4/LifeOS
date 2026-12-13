import { Plus } from 'lucide-react'
import { useState } from 'react'
import { Exercise } from '../../types/sports'
import ExerciseRow from './ExerciseRow'

interface Props {
  exercises: Exercise[]
  onChange: (exercises: Exercise[]) => void
  error?: string
}

export default function ExerciseList({ exercises, onChange, error }: Props) {
  const [newName, setNewName] = useState('')
  const [newSets, setNewSets] = useState('3')
  const [newReps, setNewReps] = useState('10')
  const [inlineError, setInlineError] = useState<string | null>(null)

  const handleAdd = () => {
    const setsNum = Number(newSets)
    const repsNum = Number(newReps)

    if (!newName.trim()) {
      setInlineError('Ingresa el nombre del ejercicio')
      return
    }
    if (!Number.isInteger(setsNum) || setsNum < 1) {
      setInlineError('Las series deben ser un entero positivo (≥ 1)')
      return
    }
    if (!Number.isInteger(repsNum) || repsNum < 1) {
      setInlineError('Las repeticiones deben ser un entero positivo (≥ 1)')
      return
    }

    setInlineError(null)
    onChange([...exercises, { name: newName.trim(), sets: setsNum, reps: repsNum }])
    setNewName('')
    setNewSets('3')
    setNewReps('10')
  }

  return (
    <div className="space-y-3">
      {exercises.length > 0 ? (
        <div className="space-y-2">
          {exercises.map((exercise, index) => (
            <ExerciseRow
              key={`${exercise.name}-${index}`}
              exercise={exercise}
              index={index}
              onUpdate={(idx, updated) => {
                const next = [...exercises]
                next[idx] = updated
                onChange(next)
              }}
              onDelete={(idx) => {
                onChange(exercises.filter((_, i) => i !== idx))
              }}
            />
          ))}
        </div>
      ) : (
        <p className="text-xs text-slate-500 italic">
          Aún no hay ejercicios agregados para este día.
        </p>
      )}

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-1">
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="Ej. Press banca"
          aria-label="Nuevo ejercicio"
          className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <div className="flex items-center gap-2">
          <input
            type="number"
            min={1}
            step={1}
            value={newSets}
            onChange={(e) => setNewSets(e.target.value)}
            aria-label="Series"
            placeholder="Series"
            className="w-20 rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <input
            type="number"
            min={1}
            step={1}
            value={newReps}
            onChange={(e) => setNewReps(e.target.value)}
            aria-label="Repeticiones"
            placeholder="Reps"
            className="w-20 rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            type="button"
            onClick={handleAdd}
            className="inline-flex items-center gap-1 px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold rounded-lg transition-colors shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            Agregar
          </button>
        </div>
      </div>

      {inlineError && <p className="text-xs text-red-600">{inlineError}</p>}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  )
}
