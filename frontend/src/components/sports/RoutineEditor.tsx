import { FormEvent, useEffect, useState } from 'react'
import { Save } from 'lucide-react'
import { Routine, TrainingDay } from '../../types/sports'
import DaySelector, { DAYS_OF_WEEK } from './DaySelector'
import ExerciseList from './ExerciseList'

interface Props {
  routine: Routine | null
  saving: boolean
  onSaveRoutine: (trainingDays: TrainingDay[]) => Promise<void>
}

export default function RoutineEditor({ routine, saving, onSaveRoutine }: Props) {
  const [trainingDays, setTrainingDays] = useState<TrainingDay[]>([])
  const [dayErrors, setDayErrors] = useState<Record<number, string>>({})
  const [exerciseErrors, setExerciseErrors] = useState<Record<number, string>>({})
  const [generalError, setGeneralError] = useState<string | null>(null)
  const [savedBanner, setSavedBanner] = useState(false)

  useEffect(() => {
    if (routine) {
      setTrainingDays(routine.trainingDays)
    }
  }, [routine])

  const handleToggleDay = (dayNum: number) => {
    setSavedBanner(false)
    setGeneralError(null)
    setTrainingDays((prev) => {
      const exists = prev.some((d) => d.day === dayNum)
      if (exists) {
        return prev.filter((d) => d.day !== dayNum)
      }
      return [...prev, { day: dayNum, muscleGroup: '', exercises: [] }]
    })
  }

  const handleMuscleGroupChange = (dayNum: number, muscleGroup: string) => {
    setSavedBanner(false)
    setTrainingDays((prev) =>
      prev.map((d) => (d.day === dayNum ? { ...d, muscleGroup } : d))
    )
  }

  const handleExercisesChange = (dayNum: number, exercises: TrainingDay['exercises']) => {
    setSavedBanner(false)
    setTrainingDays((prev) =>
      prev.map((d) => (d.day === dayNum ? { ...d, exercises } : d))
    )
  }

  const validate = (): boolean => {
    const nextDayErrors: Record<number, string> = {}
    const nextExerciseErrors: Record<number, string> = {}

    if (trainingDays.length === 0) {
      setGeneralError('Selecciona al menos un día de entrenamiento para guardar la rutina.')
      setDayErrors({})
      setExerciseErrors({})
      return false
    }

    for (const day of trainingDays) {
      if (!day.muscleGroup.trim()) {
        nextDayErrors[day.day] = 'Asigna un grupo muscular'
      }
      if (day.exercises.length === 0) {
        nextExerciseErrors[day.day] = 'Agrega al menos un ejercicio para este día'
      } else {
        const invalidEx = day.exercises.some(
          (ex) =>
            !ex.name.trim() ||
            !Number.isInteger(ex.sets) ||
            ex.sets < 1 ||
            !Number.isInteger(ex.reps) ||
            ex.reps < 1
        )
        if (invalidEx) {
          nextExerciseErrors[day.day] =
            'Todos los ejercicios deben tener nombre, series ≥ 1 y repeticiones ≥ 1'
        }
      }
    }

    setGeneralError(null)
    setDayErrors(nextDayErrors)
    setExerciseErrors(nextExerciseErrors)
    return Object.keys(nextDayErrors).length === 0 && Object.keys(nextExerciseErrors).length === 0
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!validate()) return

    const normalized = trainingDays.map((d) => ({
      ...d,
      muscleGroup: d.muscleGroup.trim(),
    }))
    await onSaveRoutine(normalized)
    setSavedBanner(true)
  }

  const getDayLabel = (dayNum: number) =>
    DAYS_OF_WEEK.find((d) => d.day === dayNum)?.label ?? `Día ${dayNum}`

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Editor de Rutina Semanal</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Selecciona tus días de entrenamiento, asigna grupos musculares y agrega ejercicios
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-semibold rounded-lg transition-colors"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Guardando...' : 'Guardar Rutina'}
        </button>
      </div>

      {generalError && (
        <div role="alert" className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg p-3">
          {generalError}
        </div>
      )}

      {savedBanner && (
        <div className="bg-green-50 border border-green-200 text-green-800 text-sm rounded-lg p-3">
          Rutina guardada correctamente. Ya puedes activarla en el ciclo mensual.
        </div>
      )}

      <DaySelector
        selectedDays={trainingDays}
        onToggleDay={handleToggleDay}
        onChangeMuscleGroup={handleMuscleGroupChange}
        dayErrors={dayErrors}
      />

      {trainingDays.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-slate-800">Ejercicios por día</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {trainingDays.map((day) => (
              <div
                key={day.day}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-slate-900">{getDayLabel(day.day)}</h4>
                  {day.muscleGroup && (
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                      {day.muscleGroup}
                    </span>
                  )}
                </div>

                <ExerciseList
                  exercises={day.exercises}
                  onChange={(exs) => handleExercisesChange(day.day, exs)}
                  error={exerciseErrors[day.day]}
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </form>
  )
}
