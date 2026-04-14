import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useVendors } from '../hooks/useData'
import VendorCard from '../components/vendor/VendorCard'
import type { Category } from '../lib/supabase'

const categories: { key: Category | 'all'; label: string; icon: string }[] = [
  { key: 'all', label: '전체', icon: '✨' },
  { key: 'studio', label: '스튜디오', icon: '📸' },
  { key: 'dress', label: '드레스', icon: '👗' },
  { key: 'makeup', label: '메이크업', icon: '💄' },
]

const stats = [
  { number: '500+', label: '등록 업체' },
  { number: '2,000+', label: '포트폴리오' },
  { number: '10,000+', label: '실제 리뷰' },
  { number: '98%', label: '만족도' },
]

export default function HomePage() {
  const [activeCategory, setActiveCategory] = useState<Category | 'all'>('all')
  const { vendors, loading } = useVendors({ category: activeCategory, sortBy: 'rating' })
  const navigate = useNavigate()

  return (
    <div className="page-enter">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <div className="hero-badge">
            💍 2026 웨딩 시즌 OPEN
          </div>
          <h1 className="hero-title">
            나만의 완벽한<br />
            <span className="highlight">스드메</span>를 찾아보세요
          </h1>
          <p className="hero-subtitle">
            스튜디오, 드레스, 메이크업 — 수백 개의 업체를 한눈에 비교하고
            <br />
            나만의 조합으로 꿈꾸던 웨딩을 완성하세요.
          </p>
          <div className="hero-cta">
            <button className="btn btn-primary" onClick={() => navigate('/explore')}>
              업체 둘러보기 →
            </button>
            <button className="btn btn-secondary" onClick={() => navigate('/planner')}>
              내 플래너 시작
            </button>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section style={{
        maxWidth: 'var(--max-width)',
        margin: '0 auto',
        padding: '0 var(--space-lg)',
        marginTop: '-40px',
        position: 'relative',
        zIndex: 10,
      }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 'var(--space-md)',
          background: 'var(--color-surface)',
          borderRadius: 'var(--radius-xl)',
          padding: 'var(--space-xl) var(--space-2xl)',
          boxShadow: 'var(--shadow-lg)',
          border: '1px solid var(--color-border-light)',
        }}>
          {stats.map(stat => (
            <div key={stat.label} style={{ textAlign: 'center' }}>
              <div style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(1.4rem, 3vw, 2rem)',
                fontWeight: 700,
                color: 'var(--color-accent)',
                lineHeight: 1.2,
              }}>
                {stat.number}
              </div>
              <div style={{
                fontSize: '0.85rem',
                color: 'var(--color-text-muted)',
                marginTop: '4px',
              }}>
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Category Section */}
      <section className="category-section">
        <div className="section-header">
          <p className="section-label">EXPLORE</p>
          <h2 className="section-title">인기 업체를 만나보세요</h2>
          <p className="section-desc">
            검증된 전문 업체들의 포트폴리오와 리뷰를 확인하세요
          </p>
        </div>

        <div className="category-tabs">
          {categories.map(cat => (
            <button
              key={cat.key}
              className={`category-tab ${activeCategory === cat.key ? 'active' : ''}`}
              data-category={cat.key}
              onClick={() => setActiveCategory(cat.key)}
            >
              <span className="tab-icon">{cat.icon}</span>
              {cat.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="loading-spinner">
            <div className="spinner" />
          </div>
        ) : vendors.length > 0 ? (
          <>
            <div className="vendor-grid">
              {vendors.slice(0, 6).map(vendor => (
                <VendorCard key={vendor.id} vendor={vendor} />
              ))}
            </div>
            <div style={{ textAlign: 'center', marginTop: 'var(--space-2xl)' }}>
              <Link
                to={`/explore${activeCategory !== 'all' ? `?category=${activeCategory}` : ''}`}
                className="btn btn-secondary"
              >
                더 많은 업체 보기 →
              </Link>
            </div>
          </>
        ) : (
          <div className="empty-state">
            <div className="icon">🔍</div>
            <div className="title">등록된 업체가 없습니다</div>
            <p>곧 다양한 업체가 등록될 예정이에요!</p>
          </div>
        )}
      </section>

      {/* How It Works */}
      <section style={{
        background: 'var(--color-bg-warm)',
        padding: 'var(--space-4xl) var(--space-lg)',
      }}>
        <div style={{ maxWidth: 'var(--max-width)', margin: '0 auto' }}>
          <div className="section-header">
            <p className="section-label">HOW IT WORKS</p>
            <h2 className="section-title">3단계로 완성하는 스드메</h2>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: 'var(--space-xl)',
          }}>
            {[
              {
                step: '01',
                icon: '🔍',
                title: '탐색 & 비교',
                desc: '스튜디오, 드레스, 메이크업 업체를 지역, 스타일, 가격으로 필터링하고 비교하세요.',
              },
              {
                step: '02',
                icon: '💝',
                title: '찜 & 선택',
                desc: '마음에 드는 업체를 찜하고, 포트폴리오와 리뷰를 꼼꼼히 확인한 후 선택하세요.',
              },
              {
                step: '03',
                icon: '📋',
                title: '플래너 완성',
                desc: '스튜디오·드레스·메이크업을 조합하여 나만의 스드메 플래너를 완성하세요.',
              },
            ].map(item => (
              <div key={item.step} style={{
                background: 'var(--color-surface)',
                borderRadius: 'var(--radius-lg)',
                padding: 'var(--space-xl)',
                border: '1px solid var(--color-border-light)',
                transition: 'var(--transition-base)',
                cursor: 'default',
              }}>
                <div style={{
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  color: 'var(--color-primary)',
                  letterSpacing: '0.1em',
                  marginBottom: 'var(--space-md)',
                }}>
                  STEP {item.step}
                </div>
                <div style={{ fontSize: '2rem', marginBottom: 'var(--space-md)' }}>
                  {item.icon}
                </div>
                <h3 style={{
                  fontSize: '1.15rem',
                  fontWeight: 600,
                  marginBottom: 'var(--space-sm)',
                }}>
                  {item.title}
                </h3>
                <p style={{
                  fontSize: '0.9rem',
                  color: 'var(--color-text-secondary)',
                  lineHeight: 1.7,
                }}>
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section style={{
        padding: 'var(--space-4xl) var(--space-lg)',
        textAlign: 'center',
      }}>
        <div style={{
          maxWidth: '680px',
          margin: '0 auto',
          background: 'linear-gradient(135deg, #8B1A4A 0%, #B84474 50%, #C9A96E 100%)',
          borderRadius: 'var(--radius-xl)',
          padding: 'var(--space-3xl)',
          color: 'white',
          boxShadow: '0 20px 60px rgba(139,26,74,0.25)',
        }}>
          <h2 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(1.5rem, 3vw, 2rem)',
            fontWeight: 700,
            marginBottom: 'var(--space-md)',
          }}>
            지금 바로 시작하세요
          </h2>
          <p style={{
            fontSize: '1rem',
            opacity: 0.9,
            marginBottom: 'var(--space-xl)',
          }}>
            무료로 가입하고 나만의 스드메 플래너를 만들어보세요
          </p>
          <button
            className="btn btn-secondary"
            style={{ background: 'white', color: 'var(--color-accent)', border: 'none' }}
            onClick={() => navigate('/explore')}
          >
            무료로 시작하기 →
          </button>
        </div>
      </section>
    </div>
  )
}
