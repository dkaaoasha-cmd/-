-- 한양대학교 AI 학사 도우미 데이터베이스 초기화 스크립트
-- Neon 또는 다른 PostgreSQL 서비스에서 실행하세요

-- 문서 테이블 (지식 베이스)
CREATE TABLE IF NOT EXISTS documents (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  category TEXT NOT NULL,
  source_url TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);

-- 대화 테이블
CREATE TABLE IF NOT EXISTS conversations (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL DEFAULT '새 대화',
  created_at TIMESTAMP DEFAULT NOW()
);

-- 메시지 테이블
CREATE TABLE IF NOT EXISTS messages (
  id SERIAL PRIMARY KEY,
  conversation_id INTEGER REFERENCES conversations(id) ON DELETE CASCADE,
  role TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- 인덱스 추가 (성능 최적화)
CREATE INDEX IF NOT EXISTS idx_messages_conversation ON messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_documents_category ON documents(category);

-- 샘플 데이터 (선택사항)
INSERT INTO documents (title, content, category, source_url) VALUES
('2024학년도 수강신청 일정', '2024학년도 1학기 수강신청은 4학년 2월 12일, 3학년 2월 13일, 2학년 2월 14일, 1학년 2월 15일에 시작됩니다. 수강정정 기간은 3월 2일부터 3월 8일까지입니다.', 'academic', 'https://www.hanyang.ac.kr/notice/123'),
('장학금 신청 안내', '성적우수 장학금은 직전학기 평점 4.0 이상인 학생에게 자동 적용됩니다. 소득분위 장학금은 가족 소득 증빙서류 제출이 필요하며, 신청 마감일은 1월 31일입니다.', 'scholarship', 'https://www.hanyang.ac.kr/scholarship'),
('백남학술정보관 이용 시간', '시험 기간에는 24시간 운영됩니다. 평시에는 평일 09:00-22:00, 토요일 09:00-17:00 운영하며 일요일과 공휴일은 휴관합니다.', 'facilities', 'https://lib.hanyang.ac.kr'),
('기숙사 입사 안내', '1학기 입사일은 2월 25일입니다. 입사 시 결핵검진 결과서와 학생증을 지참해야 합니다. 늦은 입사는 기숙사 사무실에 사전 승인을 받아야 합니다.', 'living', 'https://dorm.hanyang.ac.kr');
