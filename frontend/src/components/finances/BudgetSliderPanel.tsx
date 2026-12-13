import { useState } from 'react'
import { AlertCircle, Sliders } from 'lucide-react'
import { buildBudgetPercentages, computeBudget } from '../../services/financeService'
import { BudgetCategoryName, BudgetPercentages, FinanceProfile } from '../../types/finances'
import BudgetSlider from './BudgetSlider'

interface Props {
  profile: FinanceProfile
  selectedMonth: number
  onChangePercentages: (percentages: BudgetPercentages) => Promise<void>
}

type ManualCategory = Exclude<BudgetCategoryName, 'Ahorro'>

const MANUAL_CATEGORIES: ManualCategory[] = [
  'Salidas en pareja',
  'Compras personales y gustos',
  'Imprevistos',
]

export default function BudgetSliderPanel({
  profile,
  selectedMonth,
  onChangePercentages,
}: Props) {
  const [validationError, setValidationError] = useState<string | null>(null)
  const allocations = computeBudget(profile, selectedMonth)

  const handleManualSliderChange = (category: ManualCategory, nextValue: number) => {
    const current = profile.budgetPercentages
    const candidate = {
      'Salidas en pareja':
        category === 'Salidas en pareja' ? nextValue : current['Salidas en pareja'],
      'Compras personales y gustos':
        category === 'Compras personales y gustos'
          ? nextValue
          : current['Compras personales y gustos'],
      Imprevistos: category === 'Imprevistos' ? nextValue : current.Imprevistos,
    }

    const sum =
      candidate['Salidas en pareja'] +
      candidate['Compras personales y gustos'] +
      candidate.Imprevistos

    if (sum > 100) {
      setValidationError(
        'La suma de Salidas en pareja, Compras personales y gustos e Imprevistos no puede superar el 100%.'
      )
      return
    }

    setValidationError(null)
    const nextPercentages = buildBudgetPercentages(
      candidate['Salidas en pareja'],
      candidate['Compras personales y gustos'],
      candidate.Imprevistos
    )
    void onChangePercentages(nextPercentages)
  }

  return (
    <section className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sliders className="w-4 h-4 text-indigo-600" />
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Distribución del Presupuesto — Mes {selectedMonth}
            </h2>
            <p className="text-xs text-slate-500">
              Ajusta las categorías manuales; el porcentaje de Ahorro se actualiza automáticamente
            </p>
          </div>
        </div>
      </div>

      {validationError && (
        <div
          role="alert"
          className="bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg p-3 flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{validationError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {MANUAL_CATEGORIES.map((category) => {
          const alloc = allocations.find((a) => a.category === category)
          return (
            <BudgetSlider
              key={category}
              category={category}
              percentage={alloc?.percentage ?? 0}
              amount={alloc?.amount ?? 0}
              onChange={(val) => handleManualSliderChange(category, val)}
            />
          )
        })}

        {(() => {
          const ahorroAlloc = allocations.find((a) => a.category === 'Ahorro')
          return (
            <BudgetSlider
              category="Ahorro"
              percentage={ahorroAlloc?.percentage ?? 0}
              amount={ahorroAlloc?.amount ?? 0}
              disabled
            />
          )
        })()}
      </div>
    </section>
  )
}
