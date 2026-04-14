import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useVendors } from '../hooks/useData'
import VendorCard from '../components/vendor/VendorCard'
import type { Category } from '../lib/supabase'

const categoryOptions: { value: Category | 'all'; label: string }[] = [
  { value: 'all', label: '전체 카테고리' },
  { value: 'studio', label: '📸 스튜디오' },
  { value: 'dress', label: '👗 드레스' },
  { value: 'makeup', label: '💄 메이크업' },
]

const regionOptions = [
  '전체 지역', '서울', '경기', '인천', '부산', '대구',
  '광주', '대전', '울산', '제주', '기타',
]

const sortOptions = [
  { value: 'newest', label: '최신순' },
  { value: 'rating', label: '평점순' },
  { value: 'price_asc', label: '가격 낮은순' },
  { value: 'price_desc', label: '가격 높은순' },
]

export default function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const initialCategory = (searchParams.get('category') as Category) || 'all'

  const [category, setCategory] = useState<Category | 'all'>(initialCategory)
  const [region, setRegion] = useState('')
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState<'rating' | 'price_asc' | 'price_desc' | 'newest'>('newest')
  const [debouncedSearch, setDebouncedSearch] = useState('')

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300)
    return () => clearTimeout(timer)
  }, [search])

  const { vendors, loading } = useVendors({
    category,
    region: region || undefined,
    search: debouncedSearch || undefined,
    sortBy,
  })

  const handleCategoryChange = (value: string) => {
    const cat = value as Category | 'all'
    setCategory(cat)
    if (cat === 'all') {
      searchParams.delete('category')
    } else {
      searchParams.set('category', cat)
    }
    setSearchParams(searchParams)
  }

  return (
    <div className="explore-page page-enter">
      <div className="explore-header">
        <h1 className="explore-title">업체 탐색</h1>
        <p className="explore-count">
          {loading ? '검색 중...' : `${vendors.length}개의 업체를 찾았습니다`}
        </p>
      </div>

      {/* Filter Bar */}
      <div className="filter-bar">
        <input
          className="filter-search"
          type="text"
          placeholder="업체명으로 검색..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          id="search-input"
        />

        <select
          className="filter-select"
          value={category}
          onChange={(e) => handleCategoryChange(e.target.value)}
          id="category-filter"
        >
          {categoryOptions.map(opt => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>

        <select
          className="filter-select"
          value={region}
          onChange={(e) => setRegion(e.target.value === '전체 지역' ? '' : e.target.value)}
          id="region-filter"
        >
          {regionOptions.map(r => (
            <option key={r} value={r === '전체 지역' ? '' : r}>{r}</option>
          ))}
        </select>

        <select
          className="filter-select"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as any)}
          id="sort-filter"
        >
          {sortOptions.map(opt => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </div>

      {/* Category Quick Tabs */}
      <div className="category-tabs" style={{ justifyContent: 'flex-start', marginBottom: 'var(--space-xl)' }}>
        {categoryOptions.map(cat => (
          <button
            key={cat.value}
            className={`category-tab ${category === cat.value ? 'active' : ''}`}
            data-category={cat.value === 'all' ? 'studio' : cat.value}
            onClick={() => handleCategoryChange(cat.value)}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Results */}
      {loading ? (
        <div className="loading-spinner">
          <div className="spinner" />
        </div>
      ) : vendors.length > 0 ? (
        <div className="vendor-grid">
          {vendors.map(vendor => (
            <VendorCard key={vendor.id} vendor={vendor} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <div className="icon">😢</div>
          <div className="title">검색 결과가 없습니다</div>
          <p>다른 조건으로 다시 검색해보세요</p>
          <button
            className="btn btn-secondary btn-sm"
            style={{ marginTop: 'var(--space-md)' }}
            onClick={() => { setSearch(''); setCategory('all'); setRegion('') }}
          >
            필터 초기화
          </button>
        </div>
      )}
    </div>
  )
}
