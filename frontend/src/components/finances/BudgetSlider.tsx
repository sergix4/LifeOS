import { formatCurrency } from '../../services/financeService'
import { BudgetCategoryName } from '../../types/finances'

interface Props {
  category: BudgetCategoryName
  percentage: number
  amount: number
  disabled?: boolean
  onChange?: (percentage: number) => void
}

export default function BudgetSlider({
  category,
  percentage,
  amount,
  disabled = false,
  onChange,
}: Props) {
  return (
    <div
      className={`rounded-xl border p-4 ${
        disabled ? 'bg-indigo-50/50 border-indigo-200' : 'bg-slate-50/60 border-slate-200'
      }`}
    >
      <div className="flex items-center justify-between gap-2 mb-2">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">{category}</h3>
          {disabled && (
            <span className="text-[11px] text-indigo-700 font-medium">
              Calculado automáticamente (100% − demás categorías)
            </span>
          )}
        </div>
        <div className="text-right">
          <div className="text-sm font-bold text-slate-900">{formatCurrency(amount)}</div>
          <div className="text-xs font-semibold text-indigo-700">{percentage}%</div>
        </div>
      </div>

      <input
        type="range"
        min={0}
        max={100}
        step={1}
        value={percentage}
        disabled={disabled}
        aria-label={`Porcentaje para ${category}`}
        onChange={(e) => onChange?.(Number(e.target.value))}
        className={`w-full ${
          disabled ? 'accent-indigo-400 cursor-not-allowed opacity-70' : 'accent-indigo-600 cursor-pointer'
        }`}
      />
    </div>
  )
}
