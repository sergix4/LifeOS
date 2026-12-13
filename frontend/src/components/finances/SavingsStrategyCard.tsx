import { PiggyBank, TrendingUp } from 'lucide-react'
import { formatCurrency, getSavingsStrategy } from '../../services/financeService'

interface Props {
  selectedMonth: number
  savingsAmount: number
  savingsPercentage: number
}

export default function SavingsStrategyCard({
  selectedMonth,
  savingsAmount,
  savingsPercentage,
}: Props) {
  const strategyLabel = getSavingsStrategy(selectedMonth)
  const isEmergencyPhase = selectedMonth <= 2

  return (
    <section className="bg-gradient-to-r from-indigo-600 to-blue-600 text-white rounded-xl p-5 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
            {isEmergencyPhase ? (
              <PiggyBank className="w-5 h-5" />
            ) : (
              <TrendingUp className="w-5 h-5" />
            )}
          </div>
          <div>
            <span className="text-xs font-medium uppercase tracking-wider text-indigo-100">
              Estrategia de Ahorro — Mes {selectedMonth} ({savingsPercentage}%)
            </span>
            <h2 className="text-lg font-bold mt-0.5">{strategyLabel}</h2>
            <p className="text-xs text-indigo-100 mt-1">
              {isEmergencyPhase
                ? 'Meses 1–2: prioriza liquidez y disponibilidad inmediata para emergencias.'
                : 'Meses 3–4: canaliza tu excedente hacia rentabilidad en CDTs o inversión.'}
            </p>
          </div>
        </div>

        <div className="bg-white/15 backdrop-blur rounded-xl px-4 py-3 text-left sm:text-right shrink-0">
          <div className="text-xs text-indigo-100">Meta de ahorro del mes</div>
          <div className="text-2xl font-bold">{formatCurrency(savingsAmount)}</div>
        </div>
      </div>
    </section>
  )
}
