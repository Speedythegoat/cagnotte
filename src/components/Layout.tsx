import { Link, Outlet, useNavigate } from 'react-router-dom'
import { LogOut, Settings as SettingsIcon, Wallet } from 'lucide-react'
import { useState, useRef, useEffect } from 'react'
import { useAuth } from '../auth/AuthContext'
import ThemeToggle from './ThemeToggle'

export default function Layout() {
  const { user, signOut } = useAuth()
  const nav = useNavigate()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const initial = (user?.user_metadata?.name || user?.email || '?').charAt(0).toUpperCase()

  useEffect(() => {
    function click(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', click)
    return () => document.removeEventListener('mousedown', click)
  }, [])

  return (
    <div className="min-h-full flex flex-col bg-surface">
      <header className="sticky top-0 z-20 border-b border-app bg-surface/80 backdrop-blur-md">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="size-7 rounded-lg bg-gradient-to-br from-brand-400 to-brand-600 grid place-items-center shadow-sm transition group-hover:scale-105">
              <Wallet size={16} className="text-white" strokeWidth={2.5} />
            </div>
            <span className="font-semibold tracking-tight text-app">Cagnotte</span>
          </Link>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <div className="relative" ref={ref}>
              <button
                onClick={() => setOpen(v => !v)}
                className="size-8 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 text-white text-sm font-semibold grid place-items-center hover:shadow-md transition"
              >
                {initial}
              </button>
              {open && (
                <div className="absolute right-0 mt-2 w-48 rounded-xl bg-card border border-app shadow-lg overflow-hidden animate-scale-in origin-top-right">
                  <div className="px-3 py-2 border-b border-app">
                    <div className="text-xs text-muted truncate">{user?.email}</div>
                  </div>
                  <Link
                    to="/settings"
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 text-sm text-app hover:bg-elev transition"
                  >
                    <SettingsIcon size={14} /> Réglages
                  </Link>
                  <button
                    onClick={async () => { await signOut(); nav('/login') }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-500 hover:bg-elev transition"
                  >
                    <LogOut size={14} /> Se déconnecter
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-6 animate-fade-in">
        <Outlet />
      </main>
    </div>
  )
}
