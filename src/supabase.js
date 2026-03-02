import { createClient } from '@supabase/supabase-js'

// ⚠️ REPLACE THESE with your actual Supabase project credentials
// Get them from: https://supabase.com → Your Project → Settings → API
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://YOUR_PROJECT.supabase.co'
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'YOUR_ANON_KEY'

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)

// ─── Database helpers ───

export async function loadSettings() {
  const { data } = await supabase.from('settings').select('*').eq('id', 1).single()
  return data
}

export async function saveSettings(settings) {
  const { data, error } = await supabase.from('settings').upsert({ id: 1, ...settings })
  return { data, error }
}

export async function loadBookings() {
  const { data } = await supabase.from('bookings').select('*').order('created_at', { ascending: false })
  return data || []
}

export async function createBooking(booking) {
  const { data, error } = await supabase.from('bookings').insert([booking])
  return { data, error }
}

export async function updateBookingStatus(id, status) {
  const { data, error } = await supabase.from('bookings').update({ status }).eq('id', id)
  return { data, error }
}

export async function loadBlockedDates() {
  const { data } = await supabase.from('blocked_dates').select('*')
  return (data || []).map(d => d.date)
}

export async function addBlockedDate(date) {
  const { data, error } = await supabase.from('blocked_dates').insert([{ date }])
  return { data, error }
}

export async function removeBlockedDate(date) {
  const { data, error } = await supabase.from('blocked_dates').delete().eq('date', date)
  return { data, error }
}
