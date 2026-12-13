import { useState } from 'react'
import { AlertTriangle, CalendarCheck, Dumbbell, Play } from 'lucide-react'
import { MonthlyCycle, Routine } from '../../types/sports'
import { DAYS_OF_WEEK } from './DaySelector'

interface Props {
  selectedMonth: number
  cycle: MonthlyCycle | null
  routine: Routine | null
  loading: boolean
  activating: boolean
  error: string | null
  onActivateCycle: () => Promise<void>
  onRetry?: () => void
}

export default function MonthlyCycleView({
  selectedMonth,
  cycle,
  routine,
  loading,
  activating,
  error,
  onActivateCycle,
  onRetry,
}: Props) {
  const [showConfirmModal, setShowConfirmModal] = useState(false)

  const handleActivateClick = () => {
    if (cycle) {
      setShowConfirmModal(true)
    } else {
      void onActivateCycle()
    }
  }

  const handleConfirmOverwrite = async () => {
    setShowConfirmModal(false)
    await onActivateCycle()
  }

  const getDayLabel = (dayNum: number) =>
    DAYS_OF_WEEK.find((d) => d.day === dayNum)?.label ?? `Día ${dayNum}`

  return (
    <section className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Ciclo Mensual — Mes {selectedMonth}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Replica tu rutina semanal en las 4 semanas del mes y sincroniza eventos &quot;Gimnasio&quot; en el calendario
          </p>
        </div>

        <button
          type="button"
          onClick={handleActivateClick}
          disabled={activating || !routine || routine.trainingDays.length === 0}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white text-sm font-semibold rounded-lg transition-colors"
        >
          <Play className="w-4 h-4" />
          {activating
            ? 'Activando...'
            : cycle
              ? `Actualizar Ciclo Mes ${selectedMonth}`
              : `Activar Ciclo Mes ${selectedMonth}`}
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 animate-pulse">
          {[1, 2, 3, 4].map((w) => (
            <div key={w} className="h-36 bg-slate-100 rounded-xl" />
          ))}
        </div>
      ) : error ? (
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
              className="px-3 py-1.5 text-xs font-semibold bg-red-600 text-white rounded-lg hover:bg-red-700"
            >
              Reintentar
            </button>
          )}
        </div>
      ) : !cycle ? (
        <div className="border border-dashed border-slate-300 rounded-xl p-8 text-center">
          <Dumbbell className="w-9 h-9 text-slate-300 mx-auto mb-2" />
          <p className="text-sm font-medium text-slate-700">
            No hay ciclo activado para el Mes {selectedMonth}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Guarda una rutina semanal arriba y haz clic en &quot;Activar Ciclo Mes {selectedMonth}&quot;.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs text-green-800 bg-green-50 border border-green-200 rounded-lg px-3 py-2">
            <CalendarCheck className="w-4 h-4 text-green-600 shrink-0" />
            <span>
              Ciclo activo con <strong>{cycle.calendarEventIds.length}</strong> eventos
              &quot;Gimnasio&quot; sincronizados en el calendario ({cycle.routineSnapshot.trainingDays.length} días/semana × 4 semanas).
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((weekNumber) => (
              <div
                key={weekNumber}
                className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2.5"
              >
                <h3 className="text-sm font-bold text-slate-800 border-b border-slate-200 pb-1.5">
                  Semana {weekNumber}
                </h3>
                <div className="space-y-2">
                  {cycle.routineSnapshot.trainingDays.map((td) => (
                    <div
                      key={`${weekNumber}-${td.day}`}
                      className="bg-white rounded-lg border border-slate-200 p-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-900">
                          {getDayLabel(td.day)}
                        </span>
                        <span className="text-[11px] font-medium text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded">
                          {td.muscleGroup}
                        </span>
                      </div>
                      <ul className="mt-1.5 space-y-0.5 text-[11px] text-slate-600">
                        {td.exercises.map((ex, idx) => (
                          <li key={idx}>
                            • {ex.name} ({ex.sets}×{ex.reps})
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {showConfirmModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="overwrite-cycle-title"
        >
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-6 h-6 text-amber-500 shrink-0 mt-0.5" />
              <div>
                <h3 id="overwrite-cycle-title" className="text-base font-semibold text-slate-900">
                  ¿Sobrescribir ciclo del Mes {selectedMonth}?
                </h3>
                <p className="text-sm text-slate-600 mt-1">
                  Ya existe un ciclo mensual para el Mes {selectedMonth}. Al continuar, se reemplazará con tu rutina actual y se actualizarán los eventos &quot;Gimnasio&quot; en el calendario.
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmOverwrite}
                className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg"
              >
                Confirmar y sobrescribir
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
