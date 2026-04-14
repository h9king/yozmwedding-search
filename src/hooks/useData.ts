import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import type { Vendor, Category, Review } from '../lib/supabase'

// ─── Vendors Hook ──────────────────────────────────────────
interface UseVendorsOptions {
  category?: Category | 'all'
  region?: string
  search?: string
  sortBy?: 'rating' | 'price_asc' | 'price_desc' | 'newest'
}

export function useVendors(options: UseVendorsOptions = {}) {
  const [vendors, setVendors] = useState<Vendor[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchVendors = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      let query = supabase
        .from('vendors')
        .select('*')
        .eq('is_active', true)

      if (options.category && options.category !== 'all') {
        query = query.eq('category', options.category)
      }

      if (options.region) {
        query = query.eq('region', options.region)
      }

      if (options.search) {
        query = query.ilike('name', `%${options.search}%`)
      }

      switch (options.sortBy) {
        case 'rating':
          query = query.order('rating', { ascending: false })
          break
        case 'price_asc':
          query = query.order('price_min', { ascending: true })
          break
        case 'price_desc':
          query = query.order('price_min', { ascending: false })
          break
        case 'newest':
        default:
          query = query.order('created_at', { ascending: false })
          break
      }

      const { data, error: fetchError } = await query

      if (fetchError) throw fetchError
      setVendors(data || [])
    } catch (err: any) {
      setError(err.message || '업체 목록 불러오기 실패')
      setVendors([])
    } finally {
      setLoading(false)
    }
  }, [options.category, options.region, options.search, options.sortBy])

  useEffect(() => {
    fetchVendors()
  }, [fetchVendors])

  return { vendors, loading, error, refetch: fetchVendors }
}

// ─── Single Vendor Hook ────────────────────────────────────
export function useVendor(id: string | undefined) {
  const [vendor, setVendor] = useState<Vendor | null>(null)
  const [images, setImages] = useState<string[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) return

    const fetch = async () => {
      setLoading(true)
      const [vendorRes, imgRes] = await Promise.all([
        supabase.from('vendors').select('*').eq('id', id).single(),
        supabase.from('vendor_images').select('image_url').eq('vendor_id', id).order('order_index'),
      ])

      if (vendorRes.data) setVendor(vendorRes.data)
      if (imgRes.data) setImages(imgRes.data.map((i: any) => i.image_url))
      setLoading(false)
    }

    fetch()
  }, [id])

  return { vendor, images, loading }
}

// ─── Reviews Hook ──────────────────────────────────────────
export function useReviews(vendorId: string | undefined) {
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!vendorId) return

    const fetch = async () => {
      const { data } = await supabase
        .from('reviews')
        .select('*')
        .eq('vendor_id', vendorId)
        .order('created_at', { ascending: false })

      setReviews(data || [])
      setLoading(false)
    }

    fetch()
  }, [vendorId])

  const addReview = async (rating: number, content: string) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user || !vendorId) return false

    const { error } = await supabase.from('reviews').insert({
      vendor_id: vendorId,
      user_id: user.id,
      rating,
      content,
    })

    if (!error) {
      // 리뷰 카운트 & 평점 업데이트
      const allReviews = [...reviews, { rating } as Review]
      const avgRating = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length
      await supabase
        .from('vendors')
        .update({ rating: Math.round(avgRating * 10) / 10, review_count: allReviews.length })
        .eq('id', vendorId)

      // 리뷰 다시 로드
      const { data } = await supabase
        .from('reviews')
        .select('*')
        .eq('vendor_id', vendorId)
        .order('created_at', { ascending: false })
      setReviews(data || [])
      return true
    }
    return false
  }

  return { reviews, loading, addReview }
}

// ─── Auth Hook ─────────────────────────────────────────────
export function useAuth() {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user)
      setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null)
    })

    return () => subscription.unsubscribe()
  }, [])

  const signUp = async (email: string, password: string) => {
    const { error } = await supabase.auth.signUp({ email, password })
    if (error) throw error
  }

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
  }

  const signOut = async () => {
    await supabase.auth.signOut()
    setUser(null)
  }

  return { user, loading, signUp, signIn, signOut }
}

// ─── Favorites Hook ────────────────────────────────────────
export function useFavorites() {
  const [favorites, setFavorites] = useState<string[]>([])

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data } = await supabase
        .from('favorites')
        .select('vendor_id')
        .eq('user_id', user.id)

      if (data) setFavorites(data.map((f: any) => f.vendor_id))
    }
    load()
  }, [])

  const toggleFavorite = async (vendorId: string) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return false

    if (favorites.includes(vendorId)) {
      await supabase
        .from('favorites')
        .delete()
        .eq('user_id', user.id)
        .eq('vendor_id', vendorId)
      setFavorites(prev => prev.filter(id => id !== vendorId))
    } else {
      await supabase
        .from('favorites')
        .insert({ user_id: user.id, vendor_id: vendorId })
      setFavorites(prev => [...prev, vendorId])
    }
    return true
  }

  const isFavorite = (vendorId: string) => favorites.includes(vendorId)

  return { favorites, toggleFavorite, isFavorite }
}

// ─── Planner Hook ──────────────────────────────────────────
export function usePlanner() {
  const [planner, setPlanner] = useState<any>(null)
  const [plannerVendors, setPlannerVendors] = useState<{
    studio: Vendor | null
    dress: Vendor | null
    makeup: Vendor | null
  }>({ studio: null, dress: null, makeup: null })
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      setLoading(false)
      return
    }

    let { data } = await supabase
      .from('planner')
      .select('*')
      .eq('user_id', user.id)
      .single()

    if (!data) {
      // 새 플래너 생성
      const { data: newPlanner } = await supabase
        .from('planner')
        .insert({ user_id: user.id })
        .select()
        .single()
      data = newPlanner
    }

    setPlanner(data)

    // 선택된 업체 로드
    const vendors: any = { studio: null, dress: null, makeup: null }
    if (data?.studio_id) {
      const { data: v } = await supabase.from('vendors').select('*').eq('id', data.studio_id).single()
      vendors.studio = v
    }
    if (data?.dress_id) {
      const { data: v } = await supabase.from('vendors').select('*').eq('id', data.dress_id).single()
      vendors.dress = v
    }
    if (data?.makeup_id) {
      const { data: v } = await supabase.from('vendors').select('*').eq('id', data.makeup_id).single()
      vendors.makeup = v
    }
    setPlannerVendors(vendors)
    setLoading(false)
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const addToPlanner = async (vendorId: string, category: Category) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user || !planner) return false

    const updateField = `${category}_id`
    const { error } = await supabase
      .from('planner')
      .update({ [updateField]: vendorId, updated_at: new Date().toISOString() })
      .eq('id', planner.id)

    if (!error) {
      await load()
      return true
    }
    return false
  }

  const removeFromPlanner = async (category: Category) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user || !planner) return

    const updateField = `${category}_id`
    await supabase
      .from('planner')
      .update({ [updateField]: null, updated_at: new Date().toISOString() })
      .eq('id', planner.id)

    await load()
  }

  return { planner, plannerVendors, loading, addToPlanner, removeFromPlanner, refetch: load }
}
