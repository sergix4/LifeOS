import { FormEvent, useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { BudgetCategoryName, Expense } from '../../types/finances'

interface Props {
  isOpen: boolean
  defaultMonth: number
  onClose: () => void
  onSubmit: (expense: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>
}

interface FormErrors {
  description?: string
  amount?: string
  category?: string
  month?: string
}

const CATEGORIES: BudgetCategoryName[] = [
  'Salidas en pareja',
  'Compras personales y gustos',
  'Imprevistos',
  'Ahorro',
]

export default function ExpenseFormModal({
  isOpen,
  defaultMonth,
  onClose,
  onSubmit,
}: Props) {
  const [description, setDescription] = useState('')
  const [amountInput, setAmountInput] = useState('')
  const [category, setCategory] = useState<BudgetCategoryName>('Salidas en pareja')
  const [month, setMonth] = useState(defaultMonth)
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (isOpen) {
      setMonth(defaultMonth)
      setErrors({})
    }
  }, [isOpen, defaultMonth])

  if (!isOpen) return null

  const validate = (): boolean => {
    const nextErrors: FormErrors = {}

    if (!description.trim()) {
      nextErrors.description = 'La descripción es obligatoria'
    }

    const amount = Number(amountInput)
    if (!amountInput.trim() || !Number.isFinite(amount) || amount <= 0) {
      nextErrors.amount = 'El monto debe ser un número positivo mayor a 0'
    }

    if (!CATEGORIES.includes(category)) {
      nextErrors.category = 'Selecciona una categoría válida'
    }

    if (!Number.isInteger(month) || month < 1 || month > 4) {
      nextErrors.month = 'Selecciona un mes entre 1 y 4'
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!validate()) return

    setSubmitting(true)
    try {
      await onSubmit({
        description: description.trim(),
        amount: Number(amountInput),
        category,
        month,
      })
      setDescription('')
      setAmountInput('')
      setCategory('Salidas en pareja')
      setErrors({})
      onClose()
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="expense-modal-title"
    >
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h2 id="expense-modal-title" className="text-lg font-semibold text-slate-900">
            Registrar Gasto
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal"
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="p-6 space-y-4">
          <div>
            <label htmlFor="expense-desc" className="block text-sm font-medium text-slate-700 mb-1">
              Descripción <span className="text-red-600">*</span>
            </label>
            <input
              id="expense-desc"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ej. Cena de aniversario"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            {errors.description && <p className="mt-1 text-xs text-red-600">{errors.description}</p>}
          </div>

          <div>
            <label htmlFor="expense-amount" className="block text-sm font-medium text-slate-700 mb-1">
              Monto (COP) <span className="text-red-600">*</span>
            </label>
            <input
              id="expense-amount"
              type="number"
              min={1}
              step={100}
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value)}
              placeholder="Ej. 45000"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            {errors.amount && <p className="mt-1 text-xs text-red-600">{errors.amount}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="expense-category" className="block text-sm font-medium text-slate-700 mb-1">
                Categoría <span className="text-red-600">*</span>
              </label>
              <select
                id="expense-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as BudgetCategoryName)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              {errors.category && <p className="mt-1 text-xs text-red-600">{errors.category}</p>}
            </div>

            <div>
              <label htmlFor="expense-month" className="block text-sm font-medium text-slate-700 mb-1">
                Mes <span className="text-red-600">*</span>
              </label>
              <select
                id="expense-month"
                value={month}
                onChange={(e) => setMonth(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {[1, 2, 3, 4].map((m) => (
                  <option key={m} value={m}>
                    Mes {m}
                  </option>
                ))}
              </select>
              {errors.month && <p className="mt-1 text-xs text-red-600">{errors.month}</p>}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 rounded-lg"
            >
              {submitting ? 'Guardando...' : 'Guardar Gasto'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
