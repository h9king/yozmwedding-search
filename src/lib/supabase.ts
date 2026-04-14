import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Category = 'studio' | 'dress' | 'makeup'

export interface Vendor {
  id: string
  category: Category
  name: string
  region: string
  price_min: number
  price_max: number
  style_tags: string[]
  rating: number
  review_count: number
  thumbnail_url: string
  description: string
  address: string
  phone: string
  instagram: string
  is_active: boolean
  created_at: string
}

export interface Review {
  id: string
  vendor_id: string
  user_id: string
  rating: number
  content: string
  created_at: string
}

export interface Favorite {
  id: string
  user_id: string
  vendor_id: string
}

export interface Planner {
  id: string
  user_id: string
  studio_id: string | null
  dress_id: string | null
  makeup_id: string | null
  wedding_date: string | null
  budget: number | null
  memo: string | null
}
