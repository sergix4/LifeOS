import { AlertTriangle, Receipt } from 'lucide-react'
import {
  computeRunningTotal,
  formatCurrency,
  getAlertStatus,
} from '../../services/financeService'
import { BudgetAllocation, Expense } from '../../types/finances'
import ExpenseRow from './ExpenseRow'

interface Props {
  selectedMonth: number
  allocations: BudgetAllocation[]
  expenses: Expense[]
  loading: boolean
  error: string | null
  onDeleteExpense: (id: string) => void
  onRetry?: () => void
}

export default function ExpenseList({
  selectedMonth,
  allocations,
  expenses,
  loading,
  error,
  onDeleteExpense,
  onRetry,
}: Props) {
  if (loading) {
    return (
      <div className="space-y-3 animate-pulse">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 bg-slate-200 rounded-xl" />
          ))}
        </div>
        <div className="h-32 bg-slate-100 rounded-xl" />
      </div>
    )
  }

  if (error) {
    return (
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
    )
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {allocations.map((alloc) => {
          const runningTotal = computeRunningTotal(expenses, alloc.category, selectedMonth)
          const remaining = alloc.amount - runningTotal
          const status = getAlertStatus(runningTotal, alloc.amount)

          return (
            <div
              key={alloc.category}
              className={`rounded-xl border p-4 space-y-2 ${
                status === 'red'
                  ? 'bg-red-50 border-red-300'
                  : status === 'amber'
                    ? 'bg-amber-50 border-amber-300'
                    : 'bg-white border-slate-200'
              }`}
            >
              <div className="text-xs font-semibold text-slate-700">{alloc.category}</div>
              <div className="text-base font-bold text-slate-900">
                {formatCurrency(runningTotal)}
                <span className="text-xs font-normal text-slate-500">
                  {' '}
                  / {formatCurrency(alloc.amount)}
                </span>
              </div>
              <div
                className={`text-xs font-medium ${
                  remaining < 0 ? 'text-red-700' : 'text-slate-600'
                }`}
              >
                Restante: {formatCurrency(remaining)}
              </div>

              {status === 'amber' && (
                <div
                  role="status"
                  className="text-[11px] font-semibold text-amber-800 bg-amber-100 border border-amber-300 rounded-md px-2 py-1 flex items-center gap-1"
                >
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span>Alerta: ≥ 90% del presupuesto usado</span>
                </div>
              )}

              {status === 'red' && (
                <div
                  role="alert"
                  className="text-[11px] font-semibold text-red-800 bg-red-100 border border-red-300 rounded-md px-2 py-1 flex items-center gap-1"
                >
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span>¡Presupuesto superado (&gt; 100%)!</span>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {expenses.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-xl p-8 text-center">
          <Receipt className="w-9 h-9 text-slate-300 mx-auto mb-2" />
          <p className="text-sm font-medium text-slate-700">
            No hay gastos registrados en el Mes {selectedMonth}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Registra un gasto para hacer seguimiento a tus categorías.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {expenses.map((expense) => (
            <ExpenseRow
              key={expense.id ?? `${expense.description}-${expense.createdAt}`}
              expense={expense}
              onDelete={onDeleteExpense}
            />
          ))}
        </div>
      )}
    </div>
  )
}
