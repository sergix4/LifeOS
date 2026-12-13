import { useCallback, useEffect, useState } from 'react'
import { AlertTriangle } from 'lucide-react'
import MonthSelector from '../components/MonthSelector'
import MonthlyCycleView from '../components/sports/MonthlyCycleView'
import RoutineEditor from '../components/sports/RoutineEditor'
import {
  activateMonthlyCycle,
  getMonthlyCycle,
  getRoutine,
  saveRoutine,
} from '../services/sportsService'
import { MonthlyCycle, Routine, TrainingDay } from '../types/sports'

interface Props {}

export default function SportsPage(_props: Props) {
  const [selectedMonth, setSelectedMonth] = useState(1)
  const [routine, setRoutine] = useState<Routine | null>(null)
  const [cycle, setCycle] = useState<MonthlyCycle | null>(null)
  const [loadingRoutine, setLoadingRoutine] = useState(true)
  const [loadingCycle, setLoadingCycle] = useState(true)
  const [savingRoutine, setSavingRoutine] = useState(false)
  const [activatingCycle, setActivatingCycle] = useState(false)
  const [routineError, setRoutineError] = useState<string | null>(null)
  const [cycleError, setCycleError] = useState<string | null>(null)

  const loadRoutine = useCallback(async () => {
    setLoadingRoutine(true)
    setRoutineError(null)
    try {
      const fetched = await getRoutine()
      setRoutine(fetched)
    } catch (err) {
      setRoutineError(err instanceof Error ? err.message : 'Error al cargar la rutina')
    } finally {
      setLoadingRoutine(false)
    }
  }, [])

  const loadCycle = useCallback(async (month: number) => {
    setLoadingCycle(true)
    setCycleError(null)
    try {
      const fetched = await getMonthlyCycle(month)
      setCycle(fetched)
    } catch (err) {
      setCycleError(err instanceof Error ? err.message : 'Error al cargar el ciclo mensual')
    } finally {
      setLoadingCycle(false)
    }
  }, [])

  useEffect(() => {
    void loadRoutine()
  }, [loadRoutine])

  useEffect(() => {
    void loadCycle(selectedMonth)
  }, [selectedMonth, loadCycle])

  const handleSaveRoutine = async (trainingDays: TrainingDay[]) => {
    setSavingRoutine(true)
    setRoutineError(null)
    try {
      const saved = await saveRoutine(trainingDays)
      setRoutine(saved)
    } catch (err) {
      setRoutineError(err instanceof Error ? err.message : 'Error al guardar la rutina')
      throw err
    } finally {
      setSavingRoutine(false)
    }
  }

  const handleActivateCycle = async () => {
    if (!routine) return
    setActivatingCycle(true)
    setCycleError(null)
    try {
      const activated = await activateMonthlyCycle(selectedMonth, routine)
      setCycle(activated)
    } catch (err) {
      setCycleError(err instanceof Error ? err.message : 'Error al activar el ciclo mensual')
    } finally {
      setActivatingCycle(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Deporte &amp; Gimnasio</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Define tu rutina semanal y sincronízala en ciclos mensuales de 4 semanas
          </p>
        </div>

        <MonthSelector selectedMonth={selectedMonth} onSelectMonth={setSelectedMonth} />
      </div>

      {loadingRoutine ? (
        <div className="bg-white rounded-xl border border-slate-200 p-6 animate-pulse space-y-4">
          <div className="h-6 bg-slate-200 rounded w-1/4" />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-20 bg-slate-100 rounded-xl" />
            ))}
          </div>
        </div>
      ) : routineError ? (
        <div
          role="alert"
          className="bg-red-50 border border-red-200 text-red-800 rounded-xl p-4 flex items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-red-600 shrink-0" />
            <p className="text-sm font-medium">{routineError}</p>
          </div>
          <button
            type="button"
            onClick={loadRoutine}
            className="px-3 py-1.5 text-xs font-semibold bg-red-600 text-white rounded-lg hover:bg-red-700"
          >
            Reintentar
          </button>
        </div>
      ) : (
        <RoutineEditor
          routine={routine}
          saving={savingRoutine}
          onSaveRoutine={handleSaveRoutine}
        />
      )}

      <MonthlyCycleView
        selectedMonth={selectedMonth}
        cycle={cycle}
        routine={routine}
        loading={loadingCycle}
        activating={activatingCycle}
        error={cycleError}
        onActivateCycle={handleActivateCycle}
        onRetry={() => void loadCycle(selectedMonth)}
      />
    </div>
  )
}
