import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import AppShell from './AppShell'
import CalendarPage from './pages/CalendarPage'
import FinancesPage from './pages/FinancesPage'
import SportsPage from './pages/SportsPage'
import TasksPage from './pages/TasksPage'

interface Props {}

export default function App(_props: Props) {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AppShell />}>
          <Route index element={<Navigate to="/tasks" replace />} />
          <Route path="tasks" element={<TasksPage />} />
          <Route path="calendar" element={<CalendarPage />} />
          <Route path="sports" element={<SportsPage />} />
          <Route path="finances" element={<FinancesPage />} />
          <Route path="*" element={<Navigate to="/tasks" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
