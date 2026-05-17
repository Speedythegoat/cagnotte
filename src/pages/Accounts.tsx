import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, CheckCircle2, ExternalLink } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { computeBalances, displayName, simplifyDebts } from '../lib/debt'
import type { Item, List, ListMember, Profile } from '../lib/types'

type MemberRow = ListMember & { profile: Profile & { revolut_handle?: string | null } }

export default function Accounts() {
  const { id = '' } = useParams()
  const [list, setList] = useState<List | null>(null)
  const [items, setItems] = useState<Item[]>([])
  const [members, setMembers] = useState<MemberRow[]>([])

  useEffect(() => {
    (async () => {
      const [{ data: l }, { data: it }, { data: mb }] = await Promise.all([
        supabase.from('lists').select('*').eq('id', id).single(),
        supabase.from('items').select('*').eq('list_id', id),
        supabase.from('list_members').select('*, profile:profiles!list_members_user_id_fkey(*)').eq('list_id', id),
      ])
      setList(l ?? null)
      setItems(it ?? [])
      setMembers((mb as MemberRow[]) ?? [])
    })()
  }, [id])

  const memberIds = useMemo(() => members.map(m => m.user_id), [members])
  const balances = useMemo(() => computeBalances(items, memberIds), [items, memberIds])
  const transfers = useMemo(() => simplifyDebts(balances), [balances])
  const profileMap = useMemo(() => {
    const m = new Map<string, MemberRow['profile']>()
    for (const r of members) m.set(r.user_id, r.profile)
    return m
  }, [members])

  const maxAbs = Math.max(1, ...balances.map(b => Math.abs(b.net)))

  if (!list) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-32 rounded bg-elev animate-shimmer" />
        <div className="h-40 rounded-2xl bg-elev animate-shimmer" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <Link to={`/list/${id}`} className="inline-flex items-center gap-1 text-xs text-muted hover:text-app transition">
          <ArrowLeft size={14} /> {list.name}
        </Link>
        <h1 className="text-3xl font-bold tracking-tight text-app mt-2">Comptes</h1>
      </div>

      <section className="space-y-2">
        <h2 className="text-xs font-semibold text-muted uppercase tracking-wider">Soldes</h2>
        <ul className="rounded-2xl bg-card border border-app divide-y divide-[rgb(var(--border))]">
          {balances.map((b, i) => {
            const p = profileMap.get(b.user_id)
            const pct = (Math.abs(b.net) / maxAbs) * 100
            const positive = b.net > 0.01
            const negative = b.net < -0.01
            return (
              <li key={b.user_id} className="px-4 py-3 animate-fade-in" style={{ animationDelay: `${i * 40}ms` }}>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="size-7 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 text-white text-xs grid place-items-center font-bold shrink-0">
                      {displayName(p).charAt(0).toUpperCase()}
                    </span>
                    <span className="text-app font-medium truncate">{displayName(p)}</span>
                  </div>
                  <span className={`tabular-nums font-semibold ${positive ? 'text-brand-600 dark:text-brand-400' : negative ? 'text-red-500' : 'text-muted'}`}>
                    {b.net > 0 ? '+' : ''}{b.net.toFixed(2)} €
                  </span>
                </div>
                <div className="mt-2 h-1.5 rounded-full bg-elev overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${positive ? 'bg-brand-500' : negative ? 'bg-red-500' : ''}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </li>
            )
          })}
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-xs font-semibold text-muted uppercase tracking-wider">
          Transferts à faire {transfers.length > 0 && `(${transfers.length})`}
        </h2>
        {transfers.length === 0 ? (
          <div className="rounded-2xl bg-card border border-app px-4 py-10 text-center">
            <CheckCircle2 size={32} className="mx-auto text-brand-500 mb-2" />
            <p className="text-app font-medium">Tout est équilibré</p>
            <p className="text-xs text-muted mt-1">Aucun remboursement à faire.</p>
          </div>
        ) : (
          <ul className="space-y-2">
            {transfers.map((t, i) => {
              const from = profileMap.get(t.from)
              const to = profileMap.get(t.to)
              const handle = to?.revolut_handle?.trim()
              const revolutUrl = handle
                ? `https://revolut.me/${handle.replace(/^@/, '')}/${t.amount.toFixed(2)}EUR`
                : null
              return (
                <li
                  key={i}
                  className="rounded-2xl bg-card border border-app p-3 flex items-center justify-between gap-3 animate-fade-in hover:border-strong transition"
                  style={{ animationDelay: `${i * 40}ms` }}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Avatar name={displayName(from)} />
                    <ArrowRight size={14} className="text-subtle shrink-0" />
                    <Avatar name={displayName(to)} />
                    <div className="ml-2 min-w-0">
                      <div className="text-xs text-muted">
                        {displayName(from)} doit
                      </div>
                      <div className="text-lg font-bold tabular-nums text-app">{t.amount.toFixed(2)} €</div>
                    </div>
                  </div>
                  {revolutUrl ? (
                    <a
                      href={revolutUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="h-10 px-3 rounded-xl bg-[#0075EB] hover:bg-[#0066CC] text-white text-sm font-medium flex items-center gap-1.5 transition shrink-0"
                    >
                      Revolut <ExternalLink size={12} />
                    </a>
                  ) : (
                    <span className="text-xs text-subtle text-right shrink-0">
                      Pseudo Revolut<br/>manquant
                    </span>
                  )}
                </li>
              )
            })}
          </ul>
        )}
        <p className="text-xs text-subtle pt-1">
          💡 Chaque membre peut ajouter son pseudo Revolut dans Réglages.
        </p>
      </section>
    </div>
  )
}

function Avatar({ name }: { name: string }) {
  return (
    <span className="size-8 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 text-white text-xs grid place-items-center font-bold shrink-0">
      {name.charAt(0).toUpperCase()}
    </span>
  )
}
