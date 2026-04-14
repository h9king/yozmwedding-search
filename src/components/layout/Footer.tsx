export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div>
          <div className="footer-brand">스드메</div>
          <p className="footer-desc">
            나만의 완벽한 웨딩을 위한 스튜디오, 드레스, 메이크업 추천 서비스.
            <br />
            수백 개의 업체를 한눈에 비교하고, 나만의 조합을 완성하세요.
          </p>
        </div>
        <div>
          <div className="footer-title">서비스</div>
          <div className="footer-links">
            <a href="/explore?category=studio">스튜디오</a>
            <a href="/explore?category=dress">드레스</a>
            <a href="/explore?category=makeup">메이크업</a>
            <a href="/planner">내 플래너</a>
          </div>
        </div>
        <div>
          <div className="footer-title">안내</div>
          <div className="footer-links">
            <a href="#">이용약관</a>
            <a href="#">개인정보처리방침</a>
            <a href="#">고객센터</a>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        © 2026 스드메. All rights reserved.
      </div>
    </footer>
  )
}
