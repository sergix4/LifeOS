import { TrainingDay } from '../../types/sports'

interface Props {
  selectedDays: TrainingDay[]
  onToggleDay: (dayNumber: number) => void
  onChangeMuscleGroup: (dayNumber: number, muscleGroup: string) => void
  dayErrors: Record<number, string>
}

export const DAYS_OF_WEEK: Array<{ day: number; label: string }> = [
  { day: 1, label: 'Lunes' },
  { day: 2, label: 'Martes' },
  { day: 3, label: 'Miércoles' },
  { day: 4, label: 'Jueves' },
  { day: 5, label: 'Viernes' },
  { day: 6, label: 'Sábado' },
  { day: 0, label: 'Domingo' },
]

export default function DaySelector({
  selectedDays,
  onToggleDay,
  onChangeMuscleGroup,
  dayErrors,
}: Props) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
      {DAYS_OF_WEEK.map(({ day, label }) => {
        const activeDay = selectedDays.find((d) => d.day === day)
        const isSelected = Boolean(activeDay)

        return (
          <div
            key={day}
            className={`rounded-xl border p-3 transition-colors ${
              isSelected
                ? 'border-indigo-300 bg-indigo-50/40'
                : 'border-slate-200 bg-white hover:bg-slate-50'
            }`}
          >
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isSelected}
                onChange={() => onToggleDay(day)}
                className="w-4 h-4 rounded accent-indigo-600"
              />
              <span className="text-sm font-semibold text-slate-900">{label}</span>
            </label>

            {isSelected && (
              <div className="mt-2.5">
                <input
                  type="text"
                  value={activeDay?.muscleGroup ?? ''}
                  onChange={(e) => onChangeMuscleGroup(day, e.target.value)}
                  placeholder="Ej. Pecho/Tríceps"
                  aria-label={`Grupo muscular para ${label}`}
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                {dayErrors[day] && (
                  <p className="mt-1 text-xs text-red-600">{dayErrors[day]}</p>
                )}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
