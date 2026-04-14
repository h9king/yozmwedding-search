-- ============================================
-- 스드메 추천 앱 - Supabase 전체 셋업 SQL
-- Supabase Dashboard > SQL Editor에서 실행하세요
-- ============================================

-- ─── 1. 테이블 생성 ─────────────────────────

-- 업체 테이블
CREATE TABLE IF NOT EXISTS vendors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category TEXT NOT NULL CHECK (category IN ('studio', 'dress', 'makeup')),
  name TEXT NOT NULL,
  region TEXT,
  price_min INT,
  price_max INT,
  style_tags TEXT[],
  rating DECIMAL(2,1) DEFAULT 0,
  review_count INT DEFAULT 0,
  thumbnail_url TEXT,
  description TEXT,
  address TEXT,
  phone TEXT,
  instagram TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 포트폴리오 이미지
CREATE TABLE IF NOT EXISTS vendor_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_id UUID REFERENCES vendors(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  order_index INT DEFAULT 0
);

-- 리뷰
CREATE TABLE IF NOT EXISTS reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_id UUID REFERENCES vendors(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id),
  rating INT CHECK (rating BETWEEN 1 AND 5),
  content TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 찜 목록
CREATE TABLE IF NOT EXISTS favorites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  vendor_id UUID REFERENCES vendors(id) ON DELETE CASCADE,
  UNIQUE(user_id, vendor_id)
);

-- 플래너
CREATE TABLE IF NOT EXISTS planner (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  studio_id UUID REFERENCES vendors(id),
  dress_id UUID REFERENCES vendors(id),
  makeup_id UUID REFERENCES vendors(id),
  wedding_date DATE,
  budget INT,
  memo TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── 2. RLS (Row Level Security) 정책 ──────

-- vendors: 모든 사용자 읽기 가능
ALTER TABLE vendors ENABLE ROW LEVEL SECURITY;
CREATE POLICY "vendors_read_all" ON vendors FOR SELECT USING (true);
CREATE POLICY "vendors_insert_auth" ON vendors FOR INSERT WITH CHECK (true);
CREATE POLICY "vendors_update_auth" ON vendors FOR UPDATE USING (true);

-- vendor_images: 모든 사용자 읽기 가능
ALTER TABLE vendor_images ENABLE ROW LEVEL SECURITY;
CREATE POLICY "images_read_all" ON vendor_images FOR SELECT USING (true);
CREATE POLICY "images_insert_auth" ON vendor_images FOR INSERT WITH CHECK (true);

-- reviews: 읽기 모두 가능, 작성은 로그인 사용자만
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "reviews_read_all" ON reviews FOR SELECT USING (true);
CREATE POLICY "reviews_insert_auth" ON reviews FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "reviews_delete_own" ON reviews FOR DELETE USING (auth.uid() = user_id);

-- favorites: 본인만 접근
ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;
CREATE POLICY "favorites_read_own" ON favorites FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "favorites_insert_own" ON favorites FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "favorites_delete_own" ON favorites FOR DELETE USING (auth.uid() = user_id);

-- planner: 본인만 접근
ALTER TABLE planner ENABLE ROW LEVEL SECURITY;
CREATE POLICY "planner_read_own" ON planner FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "planner_insert_own" ON planner FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "planner_update_own" ON planner FOR UPDATE USING (auth.uid() = user_id);

-- ─── 3. 샘플 데이터 삽입 ───────────────────

-- 스튜디오 (6개)
INSERT INTO vendors (category, name, region, price_min, price_max, style_tags, rating, review_count, thumbnail_url, description, address, phone, instagram) VALUES
('studio', '루미에르 스튜디오', '서울', 800000, 1500000, ARRAY['내추럴', '감성', '필름'], 4.8, 124, 'https://images.unsplash.com/photo-1519741497674-611481863552?w=600&h=400&fit=crop', '자연광 전문 웨딩 스튜디오. 10년 이상의 경력을 바탕으로 감성적이고 자연스러운 웨딩 촬영을 제공합니다. 필름 느낌의 따뜻한 톤이 특징입니다.', '서울시 강남구 논현로 123', '02-1234-5678', 'lumiere_studio'),
('studio', '블랑 스튜디오', '서울', 1200000, 2500000, ARRAY['모던', '시크', '럭셔리'], 4.9, 89, 'https://images.unsplash.com/photo-1537633552985-df8429e8048b?w=600&h=400&fit=crop', '모던하고 세련된 웨딩 촬영 전문. 럭셔리한 공간에서 드라마틱한 웨딩 화보를 만들어드립니다.', '서울시 서초구 반포대로 45', '02-2345-6789', 'blanc_studio'),
('studio', '포레스트 스튜디오', '경기', 600000, 1200000, ARRAY['야외', '자연', '로맨틱'], 4.6, 67, 'https://images.unsplash.com/photo-1591604466107-ec97de577aff?w=600&h=400&fit=crop', '자연 속에서의 로맨틱한 웨딩 촬영. 숲, 정원, 해변 등 다양한 야외 로케이션에서 촬영합니다.', '경기도 파주시 탄현면 헤이리마을길 89', '031-456-7890', 'forest_studio'),
('studio', '소울 포토그래피', '부산', 500000, 1000000, ARRAY['감성', '빈티지', '따뜻한'], 4.7, 112, 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=600&h=400&fit=crop', '부산 바다를 배경으로 한 감성 웨딩 촬영. 따뜻한 색감의 빈티지 스타일이 인기입니다.', '부산시 해운대구 해운대로 567', '051-567-8901', 'soul_photo'),
('studio', '아뜰리에 르누아', '서울', 1500000, 3000000, ARRAY['아트', '하이엔드', '유럽풍'], 4.9, 56, 'https://images.unsplash.com/photo-1606216794079-73f85bbd57d5?w=600&h=400&fit=crop', '유럽 감성의 하이엔드 웨딩 스튜디오. 예술적인 구도와 조명으로 작품같은 웨딩 사진을 만듭니다.', '서울시 용산구 이태원로 234', '02-3456-7890', 'atelier_renoir'),
('studio', '봄날 스튜디오', '인천', 400000, 800000, ARRAY['밝은', '화사한', '합리적'], 4.5, 203, 'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?w=600&h=400&fit=crop', '합리적인 가격에 높은 퀄리티의 웨딩 촬영. 밝고 화사한 톤으로 행복한 순간을 담아드립니다.', '인천시 연수구 센트럴로 678', '032-678-9012', 'bomnal_studio');

-- 드레스 (6개)
INSERT INTO vendors (category, name, region, price_min, price_max, style_tags, rating, review_count, thumbnail_url, description, address, phone, instagram) VALUES
('dress', '라비앙로즈 드레스', '서울', 500000, 1500000, ARRAY['클래식', '엘레강스', 'A라인'], 4.8, 156, 'https://images.unsplash.com/photo-1594552072238-5c4cedb1cf65?w=600&h=400&fit=crop', '클래식하고 우아한 웨딩 드레스 전문. 50벌 이상의 프리미엄 드레스를 보유하고 있으며, 맞춤 수선 서비스를 제공합니다.', '서울시 강남구 압구정로 456', '02-4567-8901', 'lavieenrose_dress'),
('dress', '몽쉘 브라이덜', '서울', 800000, 2000000, ARRAY['모던', '머메이드', '오프숄더'], 4.7, 98, 'https://images.unsplash.com/photo-1522653216850-4f1415a174fb?w=600&h=400&fit=crop', '트렌디한 모던 브라이덜 숍. 해외 직수입 디자이너 드레스와 국내 맞춤 제작 드레스를 함께 제공합니다.', '서울시 마포구 와우산로 78', '02-5678-9012', 'monchell_bridal'),
('dress', '에버 드레스', '경기', 300000, 800000, ARRAY['심플', '미니멀', '가성비'], 4.5, 234, 'https://images.unsplash.com/photo-1585241920473-b472eb9ffbae?w=600&h=400&fit=crop', '합리적인 가격의 웨딩 드레스. 심플하고 미니멀한 디자인으로 깔끔한 실루엣을 연출합니다.', '경기도 성남시 분당구 판교역로 234', '031-789-0123', 'ever_dress'),
('dress', '벨라 꾸뛰르', '서울', 1500000, 4000000, ARRAY['럭셔리', '수제', '비즈'], 4.9, 45, 'https://images.unsplash.com/photo-1549880338-65ddcdfd017b?w=600&h=400&fit=crop', '핸드메이드 럭셔리 웨딩 드레스. 이탈리아산 원단과 수작업 비즈 장식으로 세상에 하나뿐인 드레스를 만듭니다.', '서울시 청담동 123', '02-6789-0123', 'bella_couture'),
('dress', '로맨틱 가든', '대구', 400000, 1000000, ARRAY['로맨틱', '플라워', '볼가운'], 4.6, 87, 'https://images.unsplash.com/photo-1519340241574-2cec6aef0c01?w=600&h=400&fit=crop', '로맨틱한 플라워 테마 드레스 전문. 볼가운, A라인 등 다양한 실루엣으로 동화 속 신부를 연출합니다.', '대구시 중구 동성로 567', '053-890-1234', 'romantic_garden'),
('dress', '메종 드 마리', '부산', 600000, 1300000, ARRAY['프렌치', '레이스', '로브'], 4.7, 76, 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600&h=400&fit=crop', '프렌치 스타일의 웨딩 드레스. 고급 레이스와 섬세한 디테일이 특징인 드레스를 제공합니다.', '부산시 수영구 광안해변로 890', '051-901-2345', 'maison_de_marie');

-- 메이크업 (6개)
INSERT INTO vendors (category, name, region, price_min, price_max, style_tags, rating, review_count, thumbnail_url, description, address, phone, instagram) VALUES
('makeup', '글로우 뷰티', '서울', 300000, 800000, ARRAY['내추럴', '글로우', '투명'], 4.8, 189, 'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=600&h=400&fit=crop', '자연스러운 글로우 메이크업 전문. 피부 본연의 아름다움을 살려 투명하고 빛나는 메이크업을 완성합니다.', '서울시 강남구 신사동 456', '02-7890-1234', 'glow_beauty'),
('makeup', '아르떼 메이크업', '서울', 500000, 1200000, ARRAY['아트', '럭셔리', '무대'], 4.9, 134, 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=600&h=400&fit=crop', '럭셔리 아트 메이크업. 신부의 얼굴형과 피부톤에 맞춘 1:1 맞춤 컨설팅으로 최적의 메이크업을 제안합니다.', '서울시 성동구 성수이로 789', '02-8901-2345', 'arte_makeup'),
('makeup', '블루밍 헤어메이크업', '경기', 250000, 600000, ARRAY['로맨틱', '업스타일', '꽃'], 4.6, 167, 'https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?w=600&h=400&fit=crop', '헤어와 메이크업을 동시에! 로맨틱한 업스타일과 꽃 장식이 인기인 종합 뷰티 서비스입니다.', '경기도 고양시 일산서구 킨텍스로 123', '031-012-3456', 'blooming_hm'),
('makeup', '뮤즈 뷰티룸', '부산', 200000, 500000, ARRAY['청순', '깨끗', '촬영용'], 4.7, 98, 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600&h=400&fit=crop', '촬영 전문 메이크업. 카메라에 가장 잘 받는 메이크업 테크닉으로 사진 속 완벽한 신부를 만들어드립니다.', '부산시 해운대구 벡스코대로 456', '051-123-4567', 'muse_beautyroom'),
('makeup', '르블랑 뷰티', '서울', 400000, 900000, ARRAY['시크', '매트', '모던'], 4.8, 72, 'https://images.unsplash.com/photo-1457972729786-0411a3b2b626?w=600&h=400&fit=crop', '시크하고 모던한 메이크업 스타일. 트렌디한 매트 메이크업과 세련된 헤어 스타일링을 제공합니다.', '서울시 마포구 연남로 234', '02-234-5678', 'leblanc_beauty'),
('makeup', '체리블라썸', '대전', 200000, 450000, ARRAY['화사한', '핑크', '가성비'], 4.5, 156, 'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=600&h=400&fit=crop', '화사하고 사랑스러운 메이크업 전문. 합리적인 가격으로 높은 만족도를 자랑합니다.', '대전시 서구 둔산로 567', '042-345-6789', 'cherryblossom_mu');
