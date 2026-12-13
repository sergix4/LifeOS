import { Sliders } from 'lucide-react'
import { WeightConfig } from '../../types/tasks'
import { createWeightConfig } from '../../services/taskService'

interface Props {
  weights: WeightConfig
  onChangeWeights: (weights: WeightConfig) => void
}

export default function WeightConfigPanel({ weights, onChangeWeights }: Props) {
  const handleSliderChange = (rawValue: string) => {
    const parsed = Number(rawValue)
    if (!Number.isFinite(parsed) || parsed < 0 || parsed > 1) {
      return
    }
    const nextWeights = createWeightConfig(parsed)
    onChangeWeights(nextWeights)
  }

  return (
    <section className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-2">
          <Sliders className="w-4 h-4 text-indigo-600" />
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Pesos de Prioridad</h2>
            <p className="text-xs text-slate-500">
              Prioridad = (Complejidad × Wc) + (Urgencia × Wu), siempre Wc + Wu = 1.0
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-4 flex-1 max-w-md">
          <div className="flex-1">
            <label htmlFor="wc-slider" className="sr-only">
              Peso de Complejidad (Wc)
            </label>
            <input
              id="wc-slider"
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={weights.Wc}
              onChange={(e) => handleSliderChange(e.target.value)}
              className="w-full accent-indigo-600 cursor-pointer"
            />
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold shrink-0">
            <span className="px-2.5 py-1 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200">
              Wc: {weights.Wc.toFixed(1)}
            </span>
            <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 border border-slate-200">
              Wu: {weights.Wu.toFixed(1)}
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}
