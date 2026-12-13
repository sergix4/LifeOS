import { useCallback, useEffect, useMemo, useState } from 'react'
import { AlertTriangle, Plus } from 'lucide-react'
import MonthSelector from '../components/MonthSelector'
import BudgetSliderPanel from '../components/finances/BudgetSliderPanel'
import ExpenseFormModal from '../components/finances/ExpenseFormModal'
import ExpenseList from '../components/finances/ExpenseList'
import FinanceProfileEditor from '../components/finances/FinanceProfileEditor'
import SavingsStrategyCard from '../components/finances/SavingsStrategyCard'
import {
  addExpense,
  computeBudget,
  defaultFinanceProfile,
  deleteExpense,
  getExpenses,
  getFinanceProfile,
  saveFinanceProfile,
} from '../services/financeService'
import { BudgetPercentages, Expense, FinanceProfile } from '../types/finances'

interface Props {}

export default function FinancesPage(_props: Props) {
  const [selectedMonth, setSelectedMonth] = useState(1)
  const [profile, setProfile] = useState<FinanceProfile>(defaultFinanceProfile)
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [loadingProfile, setLoadingProfile] = useState(true)
  const [loadingExpenses, setLoadingExpenses] = useState(true)
  const [savingProfile, setSavingProfile] = useState(false)
  const [profileError, setProfileError] = useState<string | null>(null)
  const [expensesError, setExpensesError] = useState<string | null>(null)
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false)

  const loadProfile = useCallback(async () => {
    setLoadingProfile(true)
    setProfileError(null)
    try {
      const fetched = await getFinanceProfile()
      setProfile(fetched)
    } catch (err) {
      setProfileError(err instanceof Error ? err.message : 'Error al cargar el perfil financiero')
    } finally {
      setLoadingProfile(false)
    }
  }, [])

  const loadExpenses = useCallback(async (month: number) => {
    setLoadingExpenses(true)
    setExpensesError(null)
    try {
      const fetched = await getExpenses(month)
      setExpenses(fetched)
    } catch (err) {
      setExpensesError(err instanceof Error ? err.message : 'Error al cargar los gastos')
    } finally {
      setLoadingExpenses(false)
    }
  }, [])

  useEffect(() => {
    void loadProfile()
  }, [loadProfile])

  useEffect(() => {
    void loadExpenses(selectedMonth)
  }, [selectedMonth, loadExpenses])

  const handleSaveProfile = async (nextProfile: FinanceProfile) => {
    setSavingProfile(true)
    setProfileError(null)
    try {
      const saved = await saveFinanceProfile(nextProfile)
      setProfile(saved)
    } catch (err) {
      setProfileError(err instanceof Error ? err.message : 'Error al guardar el perfil')
    } finally {
      setSavingProfile(false)
    }
  }

  const handlePercentagesChange = async (percentages: BudgetPercentages) => {
    const optimisticProfile: FinanceProfile = {
      ...profile,
      budgetPercentages: percentages,
    }
    setProfile(optimisticProfile)
    try {
      const saved = await saveFinanceProfile(optimisticProfile)
      setProfile(saved)
    } catch (err) {
      setProfileError(
        err instanceof Error ? err.message : 'Error al guardar la distribución del presupuesto'
      )
    }
  }

  const handleAddExpense = async (
    payload: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>
  ) => {
    const created = await addExpense(payload)
    if (created.month === selectedMonth) {
      setExpenses((prev) => [...prev, created])
    } else {
      setSelectedMonth(created.month)
    }
  }

  const handleDeleteExpense = async (id: string) => {
    try {
      await deleteExpense(id)
      setExpenses((prev) => prev.filter((e) => e.id !== id))
    } catch (err) {
      setExpensesError(err instanceof Error ? err.message : 'Error al eliminar el gasto')
    }
  }

  const allocations = useMemo(
    () => computeBudget(profile, selectedMonth),
    [profile, selectedMonth]
  )

  const ahorroAllocation = allocations.find((a) => a.category === 'Ahorro')

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Finanzas Personales</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Presupuesto mensual en COP, estrategia de ahorro y control de gastos
          </p>
        </div>

        <MonthSelector selectedMonth={selectedMonth} onSelectMonth={setSelectedMonth} />
      </div>

      {loadingProfile ? (
        <div className="bg-white rounded-xl border border-slate-200 p-6 animate-pulse space-y-4">
          <div className="h-6 bg-slate-200 rounded w-1/3" />
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-20 bg-slate-100 rounded-xl" />
            ))}
          </div>
        </div>
      ) : profileError ? (
        <div
          role="alert"
          className="bg-red-50 border border-red-200 text-red-800 rounded-xl p-4 flex items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-red-600 shrink-0" />
            <p className="text-sm font-medium">{profileError}</p>
          </div>
          <button
            type="button"
            onClick={loadProfile}
            className="px-3 py-1.5 text-xs font-semibold bg-red-600 text-white rounded-lg hover:bg-red-700"
          >
            Reintentar
          </button>
        </div>
      ) : (
        <>
          <FinanceProfileEditor
            profile={profile}
            saving={savingProfile}
            onSaveProfile={handleSaveProfile}
          />

          <BudgetSliderPanel
            profile={profile}
            selectedMonth={selectedMonth}
            onChangePercentages={handlePercentagesChange}
          />

          <SavingsStrategyCard
            selectedMonth={selectedMonth}
            savingsAmount={ahorroAllocation?.amount ?? 0}
            savingsPercentage={ahorroAllocation?.percentage ?? 0}
          />
        </>
      )}

      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Gastos del Mes {selectedMonth}
            </h2>
            <p className="text-xs text-slate-500">
              Alertas automáticas al alcanzar 90% (ámbar) y superar 100% (rojo) de cada categoría
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsExpenseModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            Registrar Gasto
          </button>
        </div>

        <ExpenseList
          selectedMonth={selectedMonth}
          allocations={allocations}
          expenses={expenses}
          loading={loadingExpenses}
          error={expensesError}
          onDeleteExpense={handleDeleteExpense}
          onRetry={() => void loadExpenses(selectedMonth)}
        />
      </section>

      <ExpenseFormModal
        isOpen={isExpenseModalOpen}
        defaultMonth={selectedMonth}
        onClose={() => setIsExpenseModalOpen(false)}
        onSubmit={handleAddExpense}
      />
    </div>
  )
}
