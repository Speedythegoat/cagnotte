import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ExternalLink, Receipt, Trash2, UserPlus, Wallet, X } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../auth/AuthContext'
import { fetchOgPreview } from '../lib/og'
import type { Item, ItemStatus, List, ListMember, Profile } from '../lib/types'
import { displayName } from '../lib/debt'

type MemberRow = ListMember & { profile: Profile }

export default function ListDetail() {
  const { id = '' } = useParams()
  const { user } = useAuth()
  const [list, setList] = useState<List | null>(null)
  const [items, setItems] = useState<Item[]>([])
  const [members, setMembers] = useState<MemberRow[]>([])
  const [url, setUrl] = useState('')
  const [busy, setBusy] = useState(false)
  const [inviteEmail, setInviteEmail] = useState('')
  const [showInvite, setShowInvite] = useState(false)
  const [err, setErr] = useState<string | null>(null)

  async function load() {
    const [{ data: l }, { data: it }, { data: mb }] = await Promise.all([
      supabase.from('lists').select('*').eq('id', id).single(),
      supabase.from('items').select('*').eq('list_id', id).order('created_at', { ascending: false }),
      supabase.from('list_members').select('*, profile:profiles!list_members_user_id_fkey(*)').eq('list_id', id),
    ])
    setList(l ?? null)
    setItems(it ?? [])
    setMembers((mb as MemberRow[]) ?? [])
  }

  useEffect(() => { load() }, [id])

  const profileMap = useMemo(() => {
    const m = new Map<string, Profile>()
    for (const r of members) m.set(r.user_id, r.profile)
    return m
  }, [members])

  const total = items.reduce((s, i) => s + (i.price ?? 0), 0)
  const perPerson = members.length > 0 ? total / members.length : 0

  async function addItem(e: React.FormEvent) {
    e.preventDefault()
    if (!url.trim() || !user) return
    setBusy(true)
    setErr(null)
    const preview = await fetchOgPreview(url.trim())
    const { error } = await supabase.from('items').insert({
      list_id: id,
      url: url.trim(),
      title: preview.title,
      image_url: preview.image,
      price: preview.price,
      status: 'proposed' as ItemStatus,
      paid_by: null,
      beneficiaries: [],
      created_by: user.id,
    })
    setBusy(false)
    if (error) {
      setErr(`${error.code ?? ''} ${error.message}`)
      return
    }
    setUrl('')
    load()
  }

  async function updateItem(itemId: string, patch: Partial<Item>) {
    await supabase.from('items').update(patch).eq('id', itemId)
    load()
  }

  async function deleteItem(itemId: string) {
    await supabase.from('items').delete().eq('id', itemId)
    load()
  }

  async function invite() {
    if (!inviteEmail.trim()) return
    const { data: prof } = await supabase
      .from('profiles')
      .select('id')
      .eq('email', inviteEmail.trim().toLowerCase())
      .maybeSingle()
    if (!prof) {
      alert("Ce mail n'a pas encore de compte. Demande-lui de se connecter une première fois.")
      return
    }
    await supabase.from('list_members').insert({ list_id: id, user_id: prof.id })
    setInviteEmail('')
    setShowInvite(false)
    load()
  }

  if (!list) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-32 rounded bg-elev animate-shimmer" />
        <div className="h-20 rounded-2xl bg-elev animate-shimmer" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <Link to="/" className="inline-flex items-center gap-1 text-xs text-muted hover:text-app transition">
          <ArrowLeft size={14} /> Mes listes
        </Link>
        <div className="mt-2 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-3xl font-bold tracking-tight text-app truncate">{list.name}</h1>
            <p className="text-sm text-muted mt-1">
              {members.length} membre{members.length > 1 ? 's' : ''} · {items.length} item{items.length > 1 ? 's' : ''}
            </p>
          </div>
          <Link
            to={`/list/${id}/accounts`}
            className="h-10 px-4 rounded-xl bg-elev hover:bg-card border border-app hover:border-strong text-sm font-medium flex items-center gap-1.5 transition text-app"
          >
            <Receipt size={16} /> Comptes
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Stat icon={<Wallet size={14} />} label="Total" value={`${total.toFixed(2)} €`} />
        <Stat icon={<Wallet size={14} />} label={`Part / ${members.length || 1}`} value={`${perPerson.toFixed(2)} €`} accent />
      </div>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold text-muted uppercase tracking-wider">Membres</h2>
          {list.is_group && (
            <button
              onClick={() => setShowInvite(v => !v)}
              className="text-xs text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1"
            >
              {showInvite ? <X size={12} /> : <UserPlus size={12} />}
              {showInvite ? 'Annuler' : 'Inviter'}
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {members.map(m => (
            <span key={m.user_id} className="text-xs px-3 py-1.5 rounded-full bg-elev border border-app text-app flex items-center gap-1.5">
              <span className="size-5 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 text-white text-[10px] grid place-items-center font-bold">
                {displayName(m.profile).charAt(0).toUpperCase()}
              </span>
              {displayName(m.profile)}{m.role === 'owner' && ' ★'}
            </span>
          ))}
        </div>
        {showInvite && (
          <div className="flex gap-2 animate-slide-down">
            <input
              type="email"
              placeholder="mail du pote"
              value={inviteEmail}
              onChange={e => setInviteEmail(e.target.value)}
              className="flex-1 h-10 px-3 rounded-xl bg-card border border-app focus:border-brand-500 outline-none text-sm text-app"
            />
            <button onClick={invite} className="h-10 px-4 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-sm font-medium transition">
              Ajouter
            </button>
          </div>
        )}
      </section>

      <form onSubmit={addItem} className="space-y-2">
        <div className="flex gap-2">
          <input
            type="url"
            required
            placeholder="Coller un lien produit..."
            value={url}
            onChange={e => setUrl(e.target.value)}
            className="flex-1 h-11 px-4 rounded-xl bg-card border border-app focus:border-brand-500 outline-none transition text-app placeholder:text-subtle"
          />
          <button
            disabled={busy}
            className="h-11 px-4 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-medium transition disabled:opacity-50 shadow-sm shadow-brand-500/20"
          >
            {busy ? <span className="size-4 inline-block border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Ajouter'}
          </button>
        </div>
        {err && <p className="text-sm text-red-500 break-all">{err}</p>}
      </form>

      <ul className="space-y-3">
        {items.map((it, i) => (
          <li key={it.id} className="animate-fade-in" style={{ animationDelay: `${i * 30}ms` }}>
            <ItemCard
              item={it}
              members={members}
              profileMap={profileMap}
              onUpdate={(patch) => updateItem(it.id, patch)}
              onDelete={() => deleteItem(it.id)}
            />
          </li>
        ))}
        {items.length === 0 && (
          <div className="rounded-2xl border-2 border-dashed border-app py-12 text-center text-muted">
            <p className="text-sm">Aucun item. Colle un lien pour commencer.</p>
          </div>
        )}
      </ul>
    </div>
  )
}

function Stat({ icon, label, value, accent }: { icon: React.ReactNode; label: string; value: string; accent?: boolean }) {
  return (
    <div className={`rounded-2xl p-4 transition ${accent ? 'bg-gradient-to-br from-brand-500 to-brand-600 text-white shadow-lg shadow-brand-500/20' : 'bg-card border border-app'}`}>
      <div className={`flex items-center gap-1.5 text-xs uppercase tracking-wider ${accent ? 'text-white/80' : 'text-muted'}`}>
        {icon}{label}
      </div>
      <div className={`text-2xl font-bold tabular-nums mt-1 ${accent ? 'text-white' : 'text-app'}`}>{value}</div>
    </div>
  )
}

function ItemCard({
  item,
  members,
  profileMap,
  onUpdate,
  onDelete,
}: {
  item: Item
  members: MemberRow[]
  profileMap: Map<string, Profile>
  onUpdate: (patch: Partial<Item>) => void
  onDelete: () => void
}) {
  const [editPrice, setEditPrice] = useState(false)
  const [priceStr, setPriceStr] = useState(item.price?.toString().replace('.', ',') ?? '')
  const benes = item.beneficiaries.length > 0 ? item.beneficiaries : members.map(m => m.user_id)

  return (
    <div className="rounded-2xl border border-app bg-card overflow-hidden hover:border-strong transition group">
      <div className="flex gap-3 p-3">
        {item.image_url ? (
          <img src={item.image_url} alt="" className="size-20 rounded-xl object-cover bg-elev shrink-0" />
        ) : (
          <div className="size-20 rounded-xl bg-elev shrink-0 grid place-items-center">
            <ExternalLink size={20} className="text-subtle" />
          </div>
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <a
              href={item.url ?? '#'}
              target="_blank"
              rel="noreferrer"
              className="font-medium text-sm leading-snug text-app hover:text-brand-500 transition line-clamp-2"
            >
              {item.title}
            </a>
            <button
              onClick={onDelete}
              className="size-7 rounded-lg text-subtle hover:text-red-500 hover:bg-red-500/10 transition grid place-items-center opacity-0 group-hover:opacity-100"
              title="Supprimer"
            >
              <Trash2 size={14} />
            </button>
          </div>
          <div className="mt-2 flex items-center gap-2 flex-wrap">
            {editPrice ? (
              <input
                type="text"
                inputMode="decimal"
                autoFocus
                value={priceStr}
                onChange={e => setPriceStr(e.target.value.replace(/[^\d.,]/g, ''))}
                onBlur={() => {
                  setEditPrice(false)
                  const n = parseFloat(priceStr.replace(',', '.'))
                  onUpdate({ price: isNaN(n) ? null : n })
                }}
                placeholder="0,00"
                className="w-24 h-7 px-2 rounded-lg bg-elev border border-brand-500 text-sm text-app outline-none"
              />
            ) : (
              <button
                onClick={() => setEditPrice(true)}
                className="text-sm font-semibold tabular-nums text-app hover:text-brand-500 transition"
              >
                {item.price != null ? `${item.price.toFixed(2)} €` : '+ prix'}
              </button>
            )}
            <StatusPill status={item.status} onChange={s => onUpdate({ status: s })} />
          </div>
        </div>
      </div>

      <div className="border-t border-app px-3 py-2.5 grid grid-cols-2 gap-3 text-xs">
        <label className="flex items-center gap-1.5">
          <span className="text-muted shrink-0">Payé par</span>
          <select
            value={item.paid_by ?? ''}
            onChange={e => onUpdate({ paid_by: e.target.value || null })}
            className="flex-1 min-w-0 h-7 px-1.5 rounded-md bg-elev border border-app text-app outline-none focus:border-brand-500"
          >
            <option value="">—</option>
            {members.map(m => (
              <option key={m.user_id} value={m.user_id}>{displayName(m.profile)}</option>
            ))}
          </select>
        </label>
        <details className="text-muted group/det">
          <summary className="cursor-pointer hover:text-app transition list-none flex items-center gap-1">
            Pour qui <span className="text-app font-medium">({benes.length})</span>
          </summary>
          <div className="mt-2 space-y-1.5">
            {members.map(m => {
              const checked = benes.includes(m.user_id)
              return (
                <label key={m.user_id} className="flex items-center gap-2 cursor-pointer text-app">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => {
                      const next = checked
                        ? benes.filter(x => x !== m.user_id)
                        : [...benes, m.user_id]
                      onUpdate({ beneficiaries: next })
                    }}
                    className="accent-brand-500"
                  />
                  {displayName(profileMap.get(m.user_id))}
                </label>
              )
            })}
          </div>
        </details>
      </div>
    </div>
  )
}

function StatusPill({ status, onChange }: { status: ItemStatus; onChange: (s: ItemStatus) => void }) {
  const next: Record<ItemStatus, ItemStatus> = {
    proposed: 'validated',
    validated: 'bought',
    bought: 'proposed',
  }
  const styles: Record<ItemStatus, string> = {
    proposed: 'bg-elev text-muted border border-app',
    validated: 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border border-blue-500/30',
    bought: 'bg-brand-500/15 text-brand-700 dark:text-brand-300 border border-brand-500/30',
  }
  const labels: Record<ItemStatus, string> = {
    proposed: 'proposé',
    validated: 'validé',
    bought: 'acheté',
  }
  return (
    <button
      onClick={() => onChange(next[status])}
      className={`text-xs px-2.5 py-0.5 rounded-full font-medium transition hover:scale-105 ${styles[status]}`}
    >
      {labels[status]}
    </button>
  )
}
