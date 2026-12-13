import { Trash2 } from 'lucide-react'
import { formatCurrency } from '../../services/financeService'
import { Expense } from '../../types/finances'

interface Props {
  expense: Expense
  onDelete: (id: string) => void
}

export default function ExpenseRow({ expense, onDelete }: Props) {
  return (
    <div className="flex items-center justify-between gap-3 bg-white px-4 py-3 rounded-xl border border-slate-200">
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-slate-900 truncate">{expense.description}</p>
        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-medium">
            {expense.category}
          </span>
          <span>Mes {expense.month}</span>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <span className="text-sm font-bold text-slate-900">
          {formatCurrency(expense.amount)}
        </span>
        {expense.id && (
          <button
            type="button"
            onClick={() => onDelete(expense.id as string)}
            aria-label={`Eliminar gasto ${expense.description}`}
            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  )
}
