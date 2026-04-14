import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useVendor, useReviews, useFavorites, usePlanner, useAuth } from '../hooks/useData'

const categoryLabel: Record<string, string> = {
  studio: '스튜디오',
  dress: '드레스',
  makeup: '메이크업',
}

const categoryColor: Record<string, string> = {
  studio: 'var(--color-studio)',
  dress: 'var(--color-dress)',
  makeup: 'var(--color-makeup)',
}

const fallbackImages: Record<string, string[]> = {
  studio: [
    'https://images.unsplash.com/photo-1519741497674-611481863552?w=800&h=500&fit=crop',
    'https://images.unsplash.com/photo-1537633552985-df8429e8048b?w=400&h=300&fit=crop',
    'https://images.unsplash.com/photo-1591604466107-ec97de577aff?w=400&h=300&fit=crop',
    'https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=400&h=300&fit=crop',
  ],
  dress: [
    'https://images.unsplash.com/photo-1594552072238-5c4cedb1cf65?w=800&h=500&fit=crop',
    'https://images.unsplash.com/photo-1522653216850-4f1415a174fb?w=400&h=300&fit=crop',
    'https://images.unsplash.com/photo-1585241920473-b472eb9ffbae?w=400&h=300&fit=crop',
    'https://images.unsplash.com/photo-1549880338-65ddcdfd017b?w=400&h=300&fit=crop',
  ],
  makeup: [
    'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=800&h=500&fit=crop',
    'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=400&h=300&fit=crop',
    'https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?w=400&h=300&fit=crop',
    'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400&h=300&fit=crop',
  ],
}

function formatPrice(n: number) {
  if (n >= 10000) return `${Math.round(n / 10000)}만원`
  return `${n.toLocaleString()}원`
}

function renderStars(rating: number) {
  return '★'.repeat(Math.floor(rating)) + (rating % 1 >= 0.5 ? '☆' : '')
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const days = Math.floor(diff / 86400000)
  if (days === 0) return '오늘'
  if (days < 7) return `${days}일 전`
  if (days < 30) return `${Math.floor(days / 7)}주 전`
  return `${Math.floor(days / 30)}개월 전`
}

export default function VendorDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { vendor, images, loading } = useVendor(id)
  const { reviews, addReview } = useReviews(id)
  const { isFavorite, toggleFavorite } = useFavorites()
  const { addToPlanner } = usePlanner()
  const { user } = useAuth()

  const [reviewRating, setReviewRating] = useState(5)
  const [reviewContent, setReviewContent] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [showReviewForm, setShowReviewForm] = useState(false)
  const [addedToPlanner, setAddedToPlanner] = useState(false)

  if (loading) {
    return (
      <div className="detail-page">
        <div className="loading-spinner"><div className="spinner" /></div>
      </div>
    )
  }

  if (!vendor) {
    return (
      <div className="detail-page">
        <div className="empty-state">
          <div className="icon">😕</div>
          <div className="title">업체를 찾을 수 없습니다</div>
          <button className="btn btn-secondary" onClick={() => navigate('/explore')}>
            목록으로 돌아가기
          </button>
        </div>
      </div>
    )
  }

  const galleryImages = images.length > 0
    ? images
    : fallbackImages[vendor.category] || []

  const handleAddReview = async () => {
    if (!reviewContent.trim()) return
    setSubmitting(true)
    const ok = await addReview(reviewRating, reviewContent)
    if (ok) {
      setReviewContent('')
      setReviewRating(5)
      setShowReviewForm(false)
    }
    setSubmitting(false)
  }

  const handleAddToPlanner = async () => {
    const ok = await addToPlanner(vendor.id, vendor.category)
    if (ok) {
      setAddedToPlanner(true)
      setTimeout(() => setAddedToPlanner(false), 2000)
    }
  }

  return (
    <div className="detail-page page-enter">
      <button className="detail-back" onClick={() => navigate(-1)}>
        ← 뒤로가기
      </button>

      {/* Hero Image */}
      <div className="detail-hero">
        <img
          className="detail-hero-img"
          src={vendor.thumbnail_url || galleryImages[0]}
          alt={vendor.name}
          onError={(e) => {
            (e.target as HTMLImageElement).src = galleryImages[0] || ''
          }}
        />
        <div className="detail-hero-overlay">
          <span
            className="detail-hero-category"
            style={{ background: categoryColor[vendor.category] }}
          >
            {categoryLabel[vendor.category]}
          </span>
          <h1 className="detail-hero-name">{vendor.name}</h1>
        </div>
      </div>

      {/* Content */}
      <div className="detail-content">
        {/* Main */}
        <div className="detail-main">
          <h2>소개</h2>
          <p className="detail-description">
            {vendor.description || `${vendor.name}은(는) ${vendor.region || ''}에 위치한 전문 ${categoryLabel[vendor.category]} 업체입니다. 최고의 서비스로 특별한 웨딩을 만들어 드립니다.`}
          </p>

          {vendor.style_tags && vendor.style_tags.length > 0 && (
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '16px' }}>
              {vendor.style_tags.map(tag => (
                <span key={tag} className="tag" style={{ fontSize: '0.85rem', padding: '6px 14px' }}>
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* Gallery */}
          {galleryImages.length > 0 && (
            <>
              <h2>포트폴리오</h2>
              <div className="detail-gallery">
                {galleryImages.slice(0, 6).map((img, i) => (
                  <img key={i} src={img} alt={`포트폴리오 ${i + 1}`} />
                ))}
              </div>
            </>
          )}

          {/* Reviews */}
          <h2 style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span>리뷰 ({reviews.length})</span>
            {user && (
              <button
                className="btn btn-sm btn-secondary"
                onClick={() => setShowReviewForm(!showReviewForm)}
              >
                {showReviewForm ? '취소' : '리뷰 작성'}
              </button>
            )}
          </h2>

          {/* Review Form */}
          {showReviewForm && (
            <div style={{
              padding: 'var(--space-lg)',
              background: 'var(--color-bg)',
              borderRadius: 'var(--radius-md)',
              marginBottom: 'var(--space-md)',
            }}>
              <div style={{ marginBottom: 'var(--space-md)' }}>
                <span style={{ fontSize: '0.9rem', fontWeight: 500, marginRight: '12px' }}>평점:</span>
                {[1, 2, 3, 4, 5].map(n => (
                  <button
                    key={n}
                    onClick={() => setReviewRating(n)}
                    style={{
                      fontSize: '1.4rem',
                      color: n <= reviewRating ? 'var(--color-primary)' : 'var(--color-border)',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      padding: '2px',
                    }}
                  >
                    ★
                  </button>
                ))}
              </div>
              <textarea
                className="form-input"
                rows={3}
                placeholder="솔직한 리뷰를 남겨주세요..."
                value={reviewContent}
                onChange={(e) => setReviewContent(e.target.value)}
                style={{ resize: 'vertical' }}
              />
              <button
                className="btn btn-primary btn-sm"
                style={{ marginTop: '12px' }}
                onClick={handleAddReview}
                disabled={submitting}
              >
                {submitting ? '등록 중...' : '리뷰 등록'}
              </button>
            </div>
          )}

          <div className="review-list">
            {reviews.length > 0 ? reviews.map(review => (
              <div key={review.id} className="review-card">
                <div className="review-header">
                  <span className="review-stars">
                    {renderStars(review.rating)} {review.rating}
                  </span>
                  <span className="review-date">{timeAgo(review.created_at)}</span>
                </div>
                <p className="review-content">{review.content}</p>
              </div>
            )) : (
              <p style={{ color: 'var(--color-text-muted)', padding: 'var(--space-lg) 0' }}>
                아직 리뷰가 없습니다. 첫 번째 리뷰를 남겨보세요!
              </p>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <aside className="detail-sidebar">
          <div className="detail-info-card">
            <div className="detail-price">
              {formatPrice(vendor.price_min)} ~ {formatPrice(vendor.price_max)}
              <span> / 패키지</span>
            </div>

            <div className="detail-info-row">
              <span className="label">평점</span>
              <span className="value" style={{ color: 'var(--color-primary-dark)' }}>
                ★ {vendor.rating} ({vendor.review_count}개 리뷰)
              </span>
            </div>
            <div className="detail-info-row">
              <span className="label">지역</span>
              <span className="value">📍 {vendor.region || '미정'}</span>
            </div>
            {vendor.phone && (
              <div className="detail-info-row">
                <span className="label">전화</span>
                <span className="value">{vendor.phone}</span>
              </div>
            )}
            {vendor.address && (
              <div className="detail-info-row">
                <span className="label">주소</span>
                <span className="value">{vendor.address}</span>
              </div>
            )}
            {vendor.instagram && (
              <div className="detail-info-row">
                <span className="label">SNS</span>
                <span className="value">
                  <a
                    href={`https://instagram.com/${vendor.instagram}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: 'var(--color-accent)' }}
                  >
                    @{vendor.instagram}
                  </a>
                </span>
              </div>
            )}

            <div className="detail-actions">
              <button
                className="btn btn-primary"
                onClick={handleAddToPlanner}
                style={{ width: '100%' }}
              >
                {addedToPlanner ? '✓ 플래너에 추가됨!' : '📋 내 플래너에 추가'}
              </button>
              <button
                className="btn btn-secondary"
                onClick={() => toggleFavorite(vendor.id)}
                style={{ width: '100%' }}
              >
                {isFavorite(vendor.id) ? '❤️ 찜 해제' : '🤍 찜하기'}
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
