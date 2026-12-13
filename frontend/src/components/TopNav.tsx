import { useLocation } from 'react-router-dom'
import { Calendar, CheckSquare, Dumbbell, LucideIcon, PieChart } from 'lucide-react'
import NavTab from './NavTab'

interface Props {
  title?: string
}

interface NavItem {
  label: string
  path: string
  icon: LucideIcon
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Tareas', path: '/tasks', icon: CheckSquare },
  { label: 'Calendario & Chat', path: '/calendar', icon: Calendar },
  { label: 'Deporte', path: '/sports', icon: Dumbbell },
  { label: 'Finanzas', path: '/finances', icon: PieChart },
]

export default function TopNav({ title = 'LifeOS' }: Props) {
  const location = useLocation()

  return (
    <header className="fixed top-0 left-0 right-0 h-16 bg-white/95 backdrop-blur border-b border-slate-200 shadow-sm z-40">
      <div className="max-w-7xl mx-auto h-full px-4 md:px-8 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold text-sm">
            L
          </div>
          <span className="text-lg font-bold text-slate-900 tracking-tight">{title}</span>
        </div>
        <nav className="flex items-center gap-1 sm:gap-2 overflow-x-auto py-1" aria-label="Navegación principal">
          {NAV_ITEMS.map((item) => (
            <NavTab
              key={item.path}
              to={item.path}
              label={item.label}
              icon={item.icon}
              isActive={location.pathname === item.path}
            />
          ))}
        </nav>
      </div>
    </header>
  )
}
