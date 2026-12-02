import { createClient } from '@supabase/supabase-js'

export const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined
export const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
export const supabase = supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null

export type Entry = { id: string; date: string; createdAt: string; [key: string]: any }
export const today = () => new Date().toISOString().slice(0, 10)
export const uid = () => crypto.randomUUID()
export const readStore = <T,>(key: string, fallback: T): T => {
  try { const v = localStorage.getItem(`manishu:${key}`); return v ? JSON.parse(v) as T : fallback } catch { return fallback }
}
export const writeStore = (key: string, value: unknown) => localStorage.setItem(`manishu:${key}`, JSON.stringify(value))
export const exportJSON = () => {
  const data: Record<string, unknown> = {}
  Object.keys(localStorage).filter(k => k.startsWith('manishu:')).forEach(k => data[k.replace('manishu:', '')] = JSON.parse(localStorage.getItem(k) || 'null'))
  downloadFile('manishu-data.json', JSON.stringify(data, null, 2), 'application/json')
}
export const downloadFile = (name: string, content: string, type = 'text/plain') => {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a'); a.href = url; a.download = name; a.click()
  URL.revokeObjectURL(url)
}
