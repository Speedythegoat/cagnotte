import { useState } from 'react'
import { Mail, Sparkles, Wallet } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'
import ThemeToggle from '../components/ThemeToggle'

export default function Login() {
  const { signInWithGoogle, signInWithEmail } = useAuth()
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)

  return (
    <div className="relative min-h-full flex flex-col bg-surface overflow-hidden">
      <div className="absolute inset-0 -z-10 opacity-50 dark:opacity-100">
        <div className="absolute -top-32 -left-32 size-96 rounded-full bg-brand-500/20 blur-3xl" />
        <div className="absolute -bottom-32 -right-32 size-96 rounded-full bg-brand-700/20 blur-3xl" />
      </div>

      <header className="flex justify-end p-4">
        <ThemeToggle />
      </header>

      <div className="flex-1 grid place-items-center p-6">
        <div className="w-full max-w-sm space-y-8 animate-fade-in">
          <div className="text-center space-y-3">
            <div className="inline-flex items-center justify-center size-14 rounded-2xl bg-gradient-to-br from-brand-400 to-brand-600 shadow-lg shadow-brand-500/30 mb-2">
              <Wallet size={28} className="text-white" strokeWidth={2.4} />
            </div>
            <h1 className="text-4xl font-bold tracking-tight text-app">Cagnotte</h1>
            <p className="text-muted text-sm leading-relaxed">
              Listes partagées entre potes <br/>
              avec calcul auto des comptes.
            </p>
          </div>

          <div className="space-y-4">
            <button
              onClick={signInWithGoogle}
              className="w-full h-11 rounded-xl bg-white text-zinc-900 font-medium hover:bg-zinc-100 transition flex items-center justify-center gap-2 shadow-sm border border-zinc-200"
            >
              <GoogleIcon /> Continuer avec Google
            </button>

            <div className="flex items-center gap-3 text-xs text-subtle">
              <div className="flex-1 h-px bg-app" />
              ou par mail
              <div className="flex-1 h-px bg-app" />
            </div>

            {sent ? (
              <div className="rounded-xl bg-brand-500/10 border border-brand-500/30 p-4 text-center animate-scale-in">
                <Sparkles size={20} className="mx-auto text-brand-500 mb-2" />
                <p className="text-sm text-app font-medium">Lien envoyé !</p>
                <p className="text-xs text-muted mt-1">Check ta boîte mail (et les spams).</p>
              </div>
            ) : (
              <form
                onSubmit={async (e) => {
                  e.preventDefault()
                  if (!email) return
                  setBusy(true)
                  await signInWithEmail(email)
                  setBusy(false)
                  setSent(true)
                }}
                className="space-y-3"
              >
                <div className="relative">
                  <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-subtle" />
                  <input
                    type="email"
                    required
                    placeholder="ton@email.fr"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="w-full h-11 pl-10 pr-3 rounded-xl bg-card border border-app focus:border-brand-500 outline-none transition text-app placeholder:text-subtle"
                  />
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full h-11 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-medium transition disabled:opacity-50 shadow-sm shadow-brand-500/20"
                >
                  {busy ? 'Envoi...' : 'Recevoir un lien magique'}
                </button>
              </form>
            )}
          </div>

          <p className="text-center text-xs text-subtle">
            Pas de compte ? Le premier login le crée automatiquement.
          </p>
        </div>
      </div>
    </div>
  )
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
    </svg>
  )
}
