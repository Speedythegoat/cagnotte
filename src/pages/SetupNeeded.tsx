import { AlertCircle, Wallet } from 'lucide-react'
import ThemeToggle from '../components/ThemeToggle'

export default function SetupNeeded() {
  return (
    <div className="relative min-h-full flex flex-col bg-surface overflow-hidden">
      <div className="absolute inset-0 -z-10 opacity-50">
        <div className="absolute -top-32 -left-32 size-96 rounded-full bg-amber-500/20 blur-3xl" />
      </div>
      <header className="flex justify-end p-4"><ThemeToggle /></header>
      <div className="flex-1 grid place-items-center p-6">
        <div className="w-full max-w-lg space-y-6 animate-fade-in">
          <div className="flex items-center gap-3">
            <div className="size-12 rounded-2xl bg-gradient-to-br from-brand-400 to-brand-600 grid place-items-center shadow-lg shadow-brand-500/30">
              <Wallet size={24} className="text-white" strokeWidth={2.4} />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-app">Cagnotte</h1>
              <p className="text-amber-500 text-xs flex items-center gap-1 mt-0.5">
                <AlertCircle size={12} /> Configuration manquante
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-app bg-card p-5 space-y-4 text-sm">
            <p className="text-app">Pour finir l'install (5 min, une seule fois) :</p>
            <ol className="space-y-3 text-muted list-decimal list-inside">
              <li>
                Crée un projet gratuit sur{' '}
                <a href="https://supabase.com/dashboard" target="_blank" rel="noreferrer" className="text-brand-600 dark:text-brand-400 underline">
                  supabase.com
                </a>
              </li>
              <li>Dans <b className="text-app">SQL Editor</b>, colle <code className="px-1.5 py-0.5 rounded bg-elev text-app text-xs">supabase/schema.sql</code> et Run</li>
              <li>Dans <b className="text-app">Auth → Providers</b>, active Google (ou laisse le magic link mail)</li>
              <li>Dans <b className="text-app">Settings → API</b>, copie <b className="text-app">Project URL</b> et la clé <b className="text-app">anon public</b></li>
              <li>
                Édite le fichier <code className="px-1.5 py-0.5 rounded bg-elev text-app text-xs">.env</code> à la racine :
                <pre className="mt-2 p-3 rounded-xl bg-elev border border-app text-xs overflow-x-auto text-app">{`VITE_SUPABASE_URL=https://xxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJh...`}</pre>
              </li>
              <li>Sauve le .env et recharge cette page</li>
            </ol>
          </div>

          <p className="text-xs text-subtle text-center">
            Détails complets dans <code className="px-1.5 py-0.5 rounded bg-elev text-app">README.md</code>
          </p>
        </div>
      </div>
    </div>
  )
}
