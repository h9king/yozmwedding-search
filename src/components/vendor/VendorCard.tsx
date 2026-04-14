import { useNavigate } from 'react-router-dom'
import { useFavorites } from '../../hooks/useData'
import type { Vendor } from '../../lib/supabase'

interface VendorCardProps {
  vendor: Vendor
}

const categoryLabel = {
  studio: '스튜디오',
  dress: '드레스',
  makeup: '메이크업',
}

const categoryEmoji = {
  studio: '📸',
  dress: '👗',
  makeup: '💄',
}

function formatPrice(min: number, max: number) {
  const formatNum = (n: number) => {
    if (n >= 10000) return `${Math.round(n / 10000)}만`
    return `${n.toLocaleString()}`
  }
  return `${formatNum(min)} ~ ${formatNum(max)}원`
}

function renderStars(rating: number) {
  const full = Math.floor(rating)
  const half = rating - full >= 0.5
  let stars = '★'.repeat(full)
  if (half) stars += '☆'
  return stars
}

// Fallback thumbnail based on category
const fallbackImages = {
  studio: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=600&h=400&fit=crop',
  dress: 'https://images.unsplash.com/photo-1594552072238-5c4cedb1cf65?w=600&h=400&fit=crop',
  makeup: 'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=600&h=400&fit=crop',
}

export default function VendorCard({ vendor }: VendorCardProps) {
  const navigate = useNavigate()
  const { isFavorite, toggleFavorite } = useFavorites()
  const isFav = isFavorite(vendor.id)

  return (
    <div
      className="vendor-card"
      onClick={() => navigate(`/vendor/${vendor.id}`)}
    >
      <div className="vendor-card-image-wrap">
        <img
          className="vendor-card-image"
          src={vendor.thumbnail_url || fallbackImages[vendor.category]}
          alt={vendor.name}
          loading="lazy"
          onError={(e) => {
            (e.target as HTMLImageElement).src = fallbackImages[vendor.category]
          }}
        />
        <span className={`vendor-card-badge ${vendor.category}`}>
          {categoryEmoji[vendor.category]} {categoryLabel[vendor.category]}
        </span>
        <button
          className={`vendor-card-fav ${isFav ? 'active' : ''}`}
          onClick={(e) => {
            e.stopPropagation()
            toggleFavorite(vendor.id)
          }}
          aria-label="찜하기"
        >
          {isFav ? '❤️' : '🤍'}
        </button>
      </div>

      <div className="vendor-card-body">
        <h3 className="vendor-card-name">{vendor.name}</h3>
        <p className="vendor-card-region">📍 {vendor.region || '지역 미정'}</p>

        <div className="vendor-card-meta">
          <div className="vendor-card-rating">
            <span className="stars">{renderStars(vendor.rating)}</span>
            <span>{vendor.rating}</span>
            <span style={{ color: 'var(--color-text-muted)', fontWeight: 400, fontSize: '0.8rem' }}>
              ({vendor.review_count})
            </span>
          </div>
          <div className="vendor-card-price">
            <strong>{formatPrice(vendor.price_min, vendor.price_max)}</strong>
          </div>
        </div>

        {vendor.style_tags && vendor.style_tags.length > 0 && (
          <div className="vendor-card-tags">
            {vendor.style_tags.slice(0, 3).map(tag => (
              <span key={tag} className="tag">{tag}</span>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
