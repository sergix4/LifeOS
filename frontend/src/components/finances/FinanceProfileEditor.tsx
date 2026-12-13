import { DollarSign, Save } from 'lucide-react'
import { FormEvent, useEffect, useState } from 'react'
import { formatCurrency } from '../../services/financeService'
import { FinanceProfile, MonthlyIncomes } from '../../types/finances'

interface Props {
  profile: FinanceProfile
  saving: boolean
  onSaveProfile: (profile: FinanceProfile) => Promise<void>
}

export default function FinanceProfileEditor({ profile, saving, onSaveProfile }: Props) {
  const [incomes, setIncomes] = useState<MonthlyIncomes>(profile.monthlyIncomes)
  const [error, setError] = useState<string | null>(null)
  const [savedBanner, setSavedBanner] = useState(false)

  useEffect(() => {
    setIncomes(profile.monthlyIncomes)
  }, [profile])

  const totalProjected =
    incomes.month1 + incomes.month2 + incomes.month3 + incomes.month4

  const handleIncomeChange = (key: keyof MonthlyIncomes, rawValue: string) => {
    setSavedBanner(false)
    setError(null)
    const numeric = Number(rawValue)
    setIncomes((prev) => ({
      ...prev,
      [key]: Number.isFinite(numeric) && numeric >= 0 ? numeric : 0,
    }))
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    for (let i = 1; i <= 4; i++) {
      const key = `month${i}` as keyof MonthlyIncomes
      if (incomes[key] <= 0) {
        setError(`El ingreso del Mes ${i} debe ser mayor a 0 COP`)
        return
      }
    }

    setError(null)
    await onSaveProfile({
      ...profile,
      monthlyIncomes: incomes,
    })
    setSavedBanner(true)
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <DollarSign className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Perfil de Ingresos (Contrato Medio Tiempo)
            </h2>
            <p className="text-xs text-slate-500">
              Ingreso proyectado total (4 meses):{' '}
              <strong className="text-slate-900">{formatCurrency(totalProjected)}</strong>
            </p>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-semibold rounded-lg transition-colors"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Guardando...' : 'Guardar Ingresos'}
        </button>
      </div>

      {error && (
        <div role="alert" className="bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg p-3">
          {error}
        </div>
      )}

      {savedBanner && (
        <div className="bg-green-50 border border-green-200 text-green-800 text-xs rounded-lg p-3">
          Perfil financiero guardado y asignaciones recalculadas.
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {([1, 2, 3, 4] as const).map((m) => {
          const key = `month${m}` as keyof MonthlyIncomes
          return (
            <div key={key} className="bg-slate-50 rounded-xl border border-slate-200 p-3">
              <label htmlFor={`income-${key}`} className="block text-xs font-semibold text-slate-700">
                Mes {m} {m === 1 ? '(25%)' : '(50%)'}
              </label>
              <input
                id={`income-${key}`}
                type="number"
                min={1}
                step={1000}
                value={incomes[key]}
                onChange={(e) => handleIncomeChange(key, e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <p className="mt-1 text-xs text-slate-500">{formatCurrency(incomes[key])}</p>
            </div>
          )
        })}
      </div>
    </form>
  )
}
