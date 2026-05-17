import type { Item, Profile } from './types'

export type Balance = { user_id: string; net: number }
export type Transfer = { from: string; to: string; amount: number }

// Compute net balance per user from a list of items.
// paid_by: the one who actually paid. beneficiaries: who the item is for.
// Each beneficiary owes (price / beneficiaries.length) to paid_by.
export function computeBalances(items: Item[], memberIds: string[]): Balance[] {
  const net = new Map<string, number>()
  for (const id of memberIds) net.set(id, 0)

  for (const it of items) {
    if (!it.paid_by || it.price == null || it.price <= 0) continue
    const benes = it.beneficiaries.length > 0 ? it.beneficiaries : memberIds
    const share = it.price / benes.length
    net.set(it.paid_by, (net.get(it.paid_by) ?? 0) + it.price)
    for (const b of benes) {
      net.set(b, (net.get(b) ?? 0) - share)
    }
  }

  return Array.from(net.entries()).map(([user_id, n]) => ({
    user_id,
    net: Math.round(n * 100) / 100,
  }))
}

// Greedy debt simplification: minimum-transfer settlement.
export function simplifyDebts(balances: Balance[]): Transfer[] {
  const debtors = balances
    .filter(b => b.net < -0.01)
    .map(b => ({ ...b, net: -b.net }))
    .sort((a, b) => b.net - a.net)
  const creditors = balances
    .filter(b => b.net > 0.01)
    .map(b => ({ ...b }))
    .sort((a, b) => b.net - a.net)

  const transfers: Transfer[] = []
  let i = 0, j = 0
  while (i < debtors.length && j < creditors.length) {
    const d = debtors[i]
    const c = creditors[j]
    const amount = Math.min(d.net, c.net)
    transfers.push({
      from: d.user_id,
      to: c.user_id,
      amount: Math.round(amount * 100) / 100,
    })
    d.net -= amount
    c.net -= amount
    if (d.net < 0.01) i++
    if (c.net < 0.01) j++
  }
  return transfers
}

export function displayName(p: Profile | undefined, fallback = 'Inconnu'): string {
  if (!p) return fallback
  return p.name || p.email || fallback
}
