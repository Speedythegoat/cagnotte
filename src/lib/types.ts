export type Profile = {
  id: string
  email: string
  name: string | null
  avatar_url: string | null
}

export type List = {
  id: string
  name: string
  owner_id: string
  is_group: boolean
  currency: string
  created_at: string
}

export type ListMember = {
  list_id: string
  user_id: string
  role: 'owner' | 'member'
  profile?: Profile
}

export type ItemStatus = 'proposed' | 'validated' | 'bought'

export type Item = {
  id: string
  list_id: string
  url: string | null
  title: string
  image_url: string | null
  price: number | null
  status: ItemStatus
  paid_by: string | null
  beneficiaries: string[]
  created_by: string
  created_at: string
}

export type NotifPref = {
  user_id: string
  list_id: string
  email_on_add: boolean
}
