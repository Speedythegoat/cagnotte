import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Bell, User as UserIcon, Wallet, Users as UsersIcon, User as UserOne } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../auth/AuthContext'
import type { List, NotifPref } from '../lib/types'

export default function Settings() {
  const { user } = useAuth()
  const [name, setName] = useState('')
  const [revolut, setRevolut] = useState('')
  const [lists, setLists] = useState<List[]>([])
  const [prefs, setPrefs] = useState<Record<string, boolean>>({})
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (!user) return
    (async () => {
      const [{ data: prof }, { data: ls }, { data: pf }] = await Promise.all([
        supabase.from('profiles').select('name,revolut_handle').eq('id', user.id).maybeSingle(),
        supabase.from('lists').select('*').order('created_at', { ascending: false }),
        supabase.from('notif_prefs').select('*').eq('user_id', user.id),
      ])
      setName(prof?.name ?? '')
      setRevolut(prof?.revolut_handle ?? '')
      setLists(ls ?? [])
      const map: Record<string, boolean> = {}
      for (const p of (pf as NotifPref[] | null) ?? []) map[p.list_id] = p.email_on_add
      setPrefs(map)
    })()
  }, [user])

  async function saveProfile() {
    if (!user) return
    await supabase.from('profiles').update({
      name: name.trim() || null,
      revolut_handle: revolut.trim() || null,
    }).eq('id', user.id)
    setSaved(true)
    setTimeout(() => setSaved(false), 1500)
  }

  async function togglePref(listId: string, value: boolean) {
    if (!user) return
    setPrefs(p => ({ ...p, [listId]: value }))
    await supabase.from('notif_prefs').upsert({
      user_id: user.id,
      list_id: listId,
      email_on_add: value,
    })
  }

  return (
    <div className="space-y-8">
      <div>
        <Link to="/" className="inline-flex items-center gap-1 text-xs text-muted hover:text-app transition">
          <ArrowLeft size={14} /> Retour
        </Link>
        <h1 className="text-3xl font-bold tracking-tight text-app mt-2">Réglages</h1>
      </div>

      <section className="space-y-3">
        <SectionHeader icon={<UserIcon size={14} />} title="Profil" />
        <div className="rounded-2xl border border-app bg-card p-5 space-y-4">
          <Field label="Nom affiché">
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full h-11 px-3 rounded-xl bg-elev border border-app focus:border-brand-500 outline-none transition text-app placeholder:text-subtle"
              placeholder="Marc"
            />
          </Field>
          <Field
            label="Pseudo Revolut"
            help={<span className="flex items-center gap-1"><Wallet size={12}/>Sert pour les boutons "Rembourser via Revolut"</span>}
          >
            <div className="flex items-center gap-0 rounded-xl bg-elev border border-app focus-within:border-brand-500 transition">
              <span className="pl-3 text-sm text-subtle">revolut.me/</span>
              <input
                value={revolut}
                onChange={e => setRevolut(e.target.value)}
                className="flex-1 h-11 pr-3 bg-transparent outline-none text-app placeholder:text-subtle text-sm"
                placeholder="ton-pseudo"
              />
            </div>
          </Field>
          <button
            onClick={saveProfile}
            className="h-11 px-5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-medium text-sm transition shadow-sm shadow-brand-500/20"
          >
            {saved ? '✓ Enregistré' : 'Enregistrer'}
          </button>
        </div>
      </section>

      <section className="space-y-3">
        <SectionHeader icon={<Bell size={14} />} title="Notifications par liste" />
        <p className="text-xs text-muted -mt-2">Recevoir un mail quand un item est ajouté.</p>
        <ul className="rounded-2xl border border-app bg-card divide-y divide-[rgb(var(--border))]">
          {lists.map(l => (
            <li key={l.id} className="px-4 py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span className={`size-8 rounded-lg grid place-items-center shrink-0 ${l.is_group ? 'bg-brand-500/10 text-brand-600 dark:text-brand-400' : 'bg-elev text-muted'}`}>
                  {l.is_group ? <UsersIcon size={14} /> : <UserOne size={14} />}
                </span>
                <div className="min-w-0">
                  <div className="font-medium text-app truncate">{l.name}</div>
                  <div className="text-xs text-muted">{l.is_group ? 'Partagée' : 'Personnelle'}</div>
                </div>
              </div>
              <Toggle checked={prefs[l.id] ?? true} onChange={v => togglePref(l.id, v)} />
            </li>
          ))}
          {lists.length === 0 && (
            <li className="px-4 py-8 text-center text-muted text-sm">Aucune liste.</li>
          )}
        </ul>
      </section>
    </div>
  )
}

function SectionHeader({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <div className="flex items-center gap-2 text-xs font-semibold text-muted uppercase tracking-wider">
      {icon}{title}
    </div>
  )
}

function Field({ label, help, children }: { label: string; help?: React.ReactNode; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-muted">{label}</span>
      <div className="mt-1.5">{children}</div>
      {help && <p className="text-xs text-subtle mt-1.5">{help}</p>}
    </label>
  )
}

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={`relative w-12 h-7 rounded-full transition shrink-0 ${checked ? 'bg-brand-500' : 'bg-elev border border-app'}`}
    >
      <span
        className={`absolute top-0.5 size-6 rounded-full bg-white shadow transition-all ${checked ? 'left-[22px]' : 'left-0.5'}`}
      />
    </button>
  )
}
