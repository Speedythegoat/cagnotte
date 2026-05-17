import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anon = import.meta.env.VITE_SUPABASE_ANON_KEY

export const isConfigured =
  !!url && !!anon && !url.includes('your-project') && !anon.includes('your-anon')

export const supabase: SupabaseClient = isConfigured
  ? createClient(url, anon)
  : (createClient('https://placeholder.supabase.co', 'placeholder-key') as SupabaseClient)
