import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Users, User as UserIcon, FolderOpen, ChevronRight } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../auth/AuthContext'
import type { List } from '../lib/types'

export default function Home() {
  const { user } = useAuth()
  const [lists, setLists] = useState<List[]>([])
  const [loading, setLoading] = useState(true)
  const [showNew, setShowNew] = useState(false)
  const [name, setName] = useState('')
  const [isGroup, setIsGroup] = useState(true)
  const [err, setErr] = useState<string | null>(null)

  async function load() {
    setLoading(true)
    const { data } = await supabase
      .from('lists')
      .select('*')
      .order('created_at', { ascending: false })
    setLists(data ?? [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  async function create(e: React.FormEvent) {
    e.preventDefault()
    setErr(null)
    if (!name.trim() || !user) return
    const { error } = await supabase.from('lists').insert({
      name: name.trim(),
      owner_id: user.id,
      is_group: isGroup,
    })
    if (error) {
      setErr(`${error.code ?? ''} ${error.message}`)
      return
    }
    setName('')
    setShowNew(false)
    load()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-app">Mes listes</h1>
          <p className="text-sm text-muted mt-1">
            {lists.length === 0 ? 'Crée ta première liste pour commencer' : `${lists.length} liste${lists.length > 1 ? 's' : ''}`}
          </p>
        </div>
        <button
          onClick={() => { setShowNew(v => !v); setErr(null) }}
          className="h-10 px-4 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-medium text-sm flex items-center gap-1.5 transition shadow-sm shadow-brand-500/20"
        >
          <Plus size={16} strokeWidth={2.5} />
          <span className="hidden sm:inline">{showNew ? 'Annuler' : 'Nouvelle'}</span>
        </button>
      </div>

      {showNew && (
        <form onSubmit={create} className="rounded-2xl border border-app bg-card p-4 space-y-4 animate-slide-down">
          <div>
            <label className="text-xs font-medium text-muted uppercase tracking-wide">Nom</label>
            <input
              autoFocus
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="ex: Local commun"
              className="mt-1.5 w-full h-11 px-3 rounded-xl bg-elev border border-app focus:border-brand-500 outline-none transition text-app placeholder:text-subtle"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setIsGroup(true)}
              className={`h-11 rounded-xl border transition flex items-center justify-center gap-2 text-sm font-medium ${
                isGroup ? 'border-brand-500 bg-brand-500/10 text-brand-700 dark:text-brand-400' : 'border-app text-muted hover:border-strong'
              }`}
            >
              <Users size={16} /> Groupe
            </button>
            <button
              type="button"
              onClick={() => setIsGroup(false)}
              className={`h-11 rounded-xl border transition flex items-center justify-center gap-2 text-sm font-medium ${
                !isGroup ? 'border-brand-500 bg-brand-500/10 text-brand-700 dark:text-brand-400' : 'border-app text-muted hover:border-strong'
              }`}
            >
              <UserIcon size={16} /> Perso
            </button>
          </div>
          <button type="submit" className="w-full h-11 rounded-xl bg-app text-surface font-medium text-sm transition hover:opacity-90" style={{ color: 'rgb(var(--bg))', backgroundColor: 'rgb(var(--fg))' }}>
            Créer
          </button>
          {err && <p className="text-sm text-red-500 break-all">{err}</p>}
        </form>
      )}

      {loading ? (
        <ul className="grid gap-3 sm:grid-cols-2">
          {[1, 2].map(i => (
            <li key={i} className="h-24 rounded-2xl border border-app bg-card animate-shimmer" />
          ))}
        </ul>
      ) : lists.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-app py-16 px-6 text-center">
          <div className="size-12 mx-auto rounded-2xl bg-elev grid place-items-center mb-3">
            <FolderOpen size={22} className="text-muted" />
          </div>
          <p className="text-app font-medium">Aucune liste pour l'instant</p>
          <p className="text-sm text-muted mt-1">Clique sur "Nouvelle" pour démarrer.</p>
        </div>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {lists.map((l, i) => (
            <li key={l.id} className="animate-fade-in" style={{ animationDelay: `${i * 40}ms` }}>
              <Link
                to={`/list/${l.id}`}
                className="group block rounded-2xl border border-app bg-card hover:border-brand-500 hover:shadow-lg hover:shadow-brand-500/5 p-4 transition-all"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className={`size-7 rounded-lg grid place-items-center shrink-0 ${l.is_group ? 'bg-brand-500/10 text-brand-600 dark:text-brand-400' : 'bg-elev text-muted'}`}>
                        {l.is_group ? <Users size={14} /> : <UserIcon size={14} />}
                      </span>
                      <span className="font-semibold text-app truncate">{l.name}</span>
                    </div>
                    <div className="mt-2 flex items-center gap-2 text-xs text-muted">
                      <span>{l.is_group ? 'Partagée' : 'Personnelle'}</span>
                      <span>·</span>
                      <span>{l.currency}</span>
                    </div>
                  </div>
                  <ChevronRight size={18} className="text-subtle group-hover:text-brand-500 group-hover:translate-x-0.5 transition" />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
