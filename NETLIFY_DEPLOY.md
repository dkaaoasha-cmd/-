# Netlify 배포 가이드

이 문서는 한양대학교 AI 학사 도우미를 GitHub를 통해 Netlify에 배포하는 방법을 설명합니다.

## 사전 준비

### 1. PostgreSQL 데이터베이스 설정 (Neon 추천)

1. [Neon](https://neon.tech)에 가입합니다
2. 새 프로젝트를 생성합니다
3. 연결 문자열(Connection String)을 복사합니다
4. 아래 SQL을 실행하여 테이블을 생성합니다:

```sql
CREATE TABLE documents (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  category TEXT NOT NULL,
  source_url TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE conversations (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL DEFAULT '새 대화',
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE messages (
  id SERIAL PRIMARY KEY,
  conversation_id INTEGER REFERENCES conversations(id),
  role TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);
```

### 2. OpenAI API 키 발급

1. [OpenAI Platform](https://platform.openai.com)에 가입합니다
2. API Keys 메뉴에서 새 API 키를 생성합니다

## Netlify 배포 단계

### 1. GitHub 저장소 생성

1. 이 프로젝트를 GitHub에 푸시합니다
2. 저장소를 Public 또는 Private으로 설정합니다

### 2. Netlify 연결

1. [Netlify](https://netlify.com)에 로그인합니다
2. "Add new site" > "Import an existing project" 선택
3. GitHub 저장소를 선택합니다

### 3. 빌드 설정

Netlify가 자동으로 `netlify.toml`을 인식합니다. 추가 설정 없이 빌드됩니다.

### 4. 환경 변수 설정

Site Settings > Environment Variables에서 다음 변수를 추가합니다:

| 변수명 | 설명 |
|--------|------|
| `DATABASE_URL` | Neon 연결 문자열 (예: `postgresql://user:pass@host/db`) |
| `OPENAI_API_KEY` | OpenAI API 키 |

### 5. 배포

"Deploy site" 버튼을 클릭하면 자동으로 빌드 및 배포됩니다.

## 초기 데이터 입력

배포 후 `/admin` 페이지에서 학사 정보 문서를 추가할 수 있습니다.

## 문제 해결

- **빌드 실패**: Netlify 빌드 로그를 확인하세요
- **API 오류**: 환경 변수가 올바르게 설정되었는지 확인하세요
- **데이터베이스 연결 실패**: Neon 연결 문자열을 다시 확인하세요
