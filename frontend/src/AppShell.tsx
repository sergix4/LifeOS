import { ReactNode } from 'react'
import { Outlet } from 'react-router-dom'
import TopNav from './components/TopNav'

interface Props {
  children?: ReactNode
}

export default function AppShell({ children }: Props) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <TopNav />
      <main className="pt-20 pb-12 px-4 md:px-8 max-w-7xl mx-auto">
        {children ?? <Outlet />}
      </main>
    </div>
  )
}
