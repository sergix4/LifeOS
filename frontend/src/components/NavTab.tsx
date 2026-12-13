import { Link } from 'react-router-dom'
import { LucideIcon } from 'lucide-react'

interface Props {
  to: string
  label: string
  icon: LucideIcon
  isActive: boolean
}

export default function NavTab({ to, label, icon: Icon, isActive }: Props) {
  return (
    <Link
      to={to}
      aria-current={isActive ? 'page' : undefined}
      className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
        isActive
          ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-transparent'
      }`}
    >
      <Icon className="w-4 h-4 shrink-0" />
      <span>{label}</span>
    </Link>
  )
}
