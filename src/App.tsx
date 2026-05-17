import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from './auth/AuthContext'
import { ThemeProvider } from './theme/ThemeContext'
import Layout from './components/Layout'
import Login from './pages/Login'
import Home from './pages/Home'
import ListDetail from './pages/ListDetail'
import Accounts from './pages/Accounts'
import Settings from './pages/Settings'
import SetupNeeded from './pages/SetupNeeded'
import { isConfigured } from './lib/supabase'
import type { ReactElement } from 'react'

function Protected({ children }: { children: ReactElement }) {
  const { session, loading } = useAuth()
  if (loading) return <FullPageSpinner />
  if (!session) return <Navigate to="/login" replace />
  return children
}

function PublicOnly({ children }: { children: ReactElement }) {
  const { session, loading } = useAuth()
  if (loading) return <FullPageSpinner />
  if (session) return <Navigate to="/" replace />
  return children
}

function FullPageSpinner() {
  return (
    <div className="min-h-full grid place-items-center">
      <div className="size-8 rounded-full border-2 border-app border-t-brand-500 animate-spin" />
    </div>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      {!isConfigured ? (
        <SetupNeeded />
      ) : (
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<PublicOnly><Login /></PublicOnly>} />
              <Route element={<Protected><Layout /></Protected>}>
                <Route path="/" element={<Home />} />
                <Route path="/list/:id" element={<ListDetail />} />
                <Route path="/list/:id/accounts" element={<Accounts />} />
                <Route path="/settings" element={<Settings />} />
              </Route>
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      )}
    </ThemeProvider>
  )
}
