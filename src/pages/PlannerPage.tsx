import { useNavigate } from 'react-router-dom'
import { usePlanner, useAuth } from '../hooks/useData'
import type { Category } from '../lib/supabase'

const slots: { key: Category; icon: string; label: string; hint: string }[] = [
  { key: 'studio', icon: '📸', label: '스튜디오', hint: '웨딩 촬영 스튜디오를 선택하세요' },
  { key: 'dress', icon: '👗', label: '드레스', hint: '웨딩 드레스 업체를 선택하세요' },
  { key: 'makeup', icon: '💄', label: '메이크업', hint: '헤어&메이크업 업체를 선택하세요' },
]

const fallbackImages: Record<string, string> = {
  studio: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=400&h=200&fit=crop',
  dress: 'https://images.unsplash.com/photo-1594552072238-5c4cedb1cf65?w=400&h=200&fit=crop',
  makeup: 'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=400&h=200&fit=crop',
}

function formatPrice(n: number | null | undefined) {
  if (!n) return '0원'
  if (n >= 10000) return `${Math.round(n / 10000)}만원`
  return `${n.toLocaleString()}원`
}

export default function PlannerPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { plannerVendors, loading, removeFromPlanner } = usePlanner()

  if (!user) {
    return (
      <div className="planner-page page-enter">
        <div className="empty-state">
          <div className="icon">🔐</div>
          <div className="title">로그인이 필요합니다</div>
          <p>내 스드메 플래너를 사용하려면 로그인해주세요</p>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="planner-page">
        <div className="loading-spinner"><div className="spinner" /></div>
      </div>
    )
  }

  const totalMin = (plannerVendors.studio?.price_min || 0) +
    (plannerVendors.dress?.price_min || 0) +
    (plannerVendors.makeup?.price_min || 0)

  const totalMax = (plannerVendors.studio?.price_max || 0) +
    (plannerVendors.dress?.price_max || 0) +
    (plannerVendors.makeup?.price_max || 0)

  const filledCount = [plannerVendors.studio, plannerVendors.dress, plannerVendors.makeup]
    .filter(Boolean).length

  return (
    <div className="planner-page page-enter">
      <h1 className="planner-title">내 스드메 플래너</h1>
      <p className="planner-subtitle">
        스튜디오 · 드레스 · 메이크업을 조합하여 나만의 완벽한 웨딩을 완성하세요
        <span style={{
          marginLeft: '12px',
          padding: '2px 10px',
          background: filledCount === 3 ? 'rgba(76,175,80,0.1)' : 'rgba(201,169,110,0.15)',
          color: filledCount === 3 ? '#4CAF50' : 'var(--color-primary-dark)',
          borderRadius: 'var(--radius-full)',
          fontSize: '0.8rem',
          fontWeight: 600,
        }}>
          {filledCount}/3 완성
        </span>
      </p>

      {/* Planner Slots */}
      <div className="planner-grid">
        {slots.map(slot => {
          const vendor = plannerVendors[slot.key]
          return (
            <div key={slot.key} className={`planner-slot ${vendor ? 'filled' : ''}`}>
              {vendor ? (
                <>
                  <img
                    className="planner-slot-img"
                    src={vendor.thumbnail_url || fallbackImages[slot.key]}
                    alt={vendor.name}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = fallbackImages[slot.key]
                    }}
                  />
                  <div style={{ padding: '4px 0' }}>
                    <div style={{
                      display: 'flex', alignItems: 'center', gap: '8px',
                      marginBottom: '4px',
                    }}>
                      <span style={{ fontSize: '1.2rem' }}>{slot.icon}</span>
                      <span style={{
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        color: 'var(--color-text-muted)',
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em',
                      }}>
                        {slot.label}
                      </span>
                    </div>
                    <div className="planner-slot-name">{vendor.name}</div>
                    <div className="planner-slot-price">
                      {formatPrice(vendor.price_min)} ~ {formatPrice(vendor.price_max)}
                    </div>
                    <div style={{
                      display: 'flex',
                      gap: '8px',
                      marginTop: '12px',
                    }}>
                      <button
                        className="btn btn-sm btn-secondary"
                        style={{ flex: 1 }}
                        onClick={() => navigate(`/vendor/${vendor.id}`)}
                      >
                        상세보기
                      </button>
                      <button
                        className="btn btn-sm"
                        style={{
                          flex: 1,
                          color: '#E74C6F',
                          border: '1px solid rgba(231,76,111,0.3)',
                          borderRadius: 'var(--radius-full)',
                        }}
                        onClick={() => removeFromPlanner(slot.key)}
                      >
                        제거
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <span className="planner-slot-icon">{slot.icon}</span>
                  <span className="planner-slot-label">{slot.label}</span>
                  <span className="planner-slot-hint">{slot.hint}</span>
                  <button
                    className="btn btn-sm btn-gold"
                    onClick={() => navigate(`/explore?category=${slot.key}`)}
                  >
                    업체 탐색하기
                  </button>
                </>
              )}
            </div>
          )
        })}
      </div>

      {/* Budget Summary */}
      <div className="budget-card">
        <h2 className="budget-title">💰 예산 요약</h2>
        <div className="budget-row">
          <span className="label">📸 스튜디오</span>
          <span className="amount">
            {plannerVendors.studio
              ? `${formatPrice(plannerVendors.studio.price_min)} ~ ${formatPrice(plannerVendors.studio.price_max)}`
              : '미선택'}
          </span>
        </div>
        <div className="budget-row">
          <span className="label">👗 드레스</span>
          <span className="amount">
            {plannerVendors.dress
              ? `${formatPrice(plannerVendors.dress.price_min)} ~ ${formatPrice(plannerVendors.dress.price_max)}`
              : '미선택'}
          </span>
        </div>
        <div className="budget-row">
          <span className="label">💄 메이크업</span>
          <span className="amount">
            {plannerVendors.makeup
              ? `${formatPrice(plannerVendors.makeup.price_min)} ~ ${formatPrice(plannerVendors.makeup.price_max)}`
              : '미선택'}
          </span>
        </div>
        <div className="budget-row budget-total">
          <span className="label">총 예상 비용</span>
          <span className="amount" style={{ color: 'var(--color-accent)' }}>
            {totalMin || totalMax
              ? `${formatPrice(totalMin)} ~ ${formatPrice(totalMax)}`
              : '업체를 선택해주세요'}
          </span>
        </div>
      </div>
    </div>
  )
}
