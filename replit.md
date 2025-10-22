# 꿈이자라는뜰 - 발달장애인 성장 기록 플랫폼

## 프로젝트 개요

'꿈이자라는뜰'은 발달장애인의 일상 기록을 체계적으로 관리하고, AI 기반 감정 중립화 기능을 통해 교사와 보호자 간의 신뢰할 수 있는 커뮤니케이션을 지원하는 웹 기반 모바일 반응형 플랫폼입니다.

### 핵심 가치
- **Understanding (맥락에 대한 이해)**: 인과 시각화를 통해 행동의 배경과 인과 관계 파악
- **Reliable (신뢰 관계의 유지)**: AI 기반 감정 중립화로 기록의 신뢰도 향상
- **Valuable (추가 가치의 창출)**: 축적된 기록을 통한 성장 프로필 생성 지원

## 최근 변경사항

### 2025-10-22 - MVP 완성 🎉
- ✅ Task 1: 전체 데이터 모델 정의 및 모든 React 컴포넌트 구축 완료
- ✅ Task 2: 모든 Backend API 엔드포인트 구현 및 OpenAI GPT-5 통합 완료
- ✅ Task 3: 프론트엔드-백엔드 통합 및 End-to-End 테스트 완료

**핵심 기능 구현 완료:**
1. 이메일 기반 인증 시스템 (회원가입/로그인/세션 관리)
2. **AI 기반 감정 중립화 (F02.01 - 최우선 기능)** ✅
   - GPT-5 모델을 사용한 실시간 텍스트 분석
   - 사용자가 수동으로 트리거 가능
   - 원본/제안 텍스트 비교 UI
   - 수락/거절 선택 가능
3. 기록 작성 시스템 (텍스트, 시간대, 감정 카드)
4. 인과 시각화 준비 (linkedRecordId 구조)
5. 댓글 및 알림 시스템
6. 역할 기반 접근 제어 (teacher/guardian/person)
7. 모바일 반응형 UI

**기술적 개선사항:**
- express-session 기반 세션 관리
- bcrypt 비밀번호 해싱
- Drizzle ORM leftJoin으로 author 정보 포함
- React Query를 통한 효율적인 데이터 페칭
- clientRecordSchema로 클라이언트-서버 타입 안전성 확보

## MVP 기능

### 1. 사용자 인증 및 역할 관리
- 이메일 기반 회원가입/로그인
- 3가지 사용자 역할: 교사 (teacher), 보호자 (guardian), 발달장애인 본인 (person)
- 역할별 대시보드 및 권한 관리

### 2. 기록 작성 시스템 (F01.01)
- 텍스트 기록 (줄글)
- 이미지/동영상 첨부 (최대 20개)
- 파일 첨부 (최대 5개)
- 감정 카드 선택 (기뻐요, 혼란스러워요, 슬퍼요, 화나요, 신나요, 피곤해요, 불안해요, 차분해요)
- 시간대 플래그 (등교 전, 등교 중, 하교 후)
- 가시성 설정 (공개, 공유, 비공개)

### 3. AI 기반 감정 중립화 (F02.01)
- 실시간 텍스트 분석으로 모호하거나 과격한 표현 감지
- 중립적 언어로 재구성 제안
- 교사가 제안 수락/거절 선택 가능
- OpenAI GPT-5 모델 사용 (Replit AI Integrations)

### 4. 인과 시각화 템플릿 (F01.02)
- 교사 기록 작성 시 보호자의 등교 전 기록 자동 연결
- 시간순 타임라인 뷰
- 연결된 기록 표시로 맥락적 이해 지원

### 5. 소통 및 피드백
- 양방향 댓글 시스템 (보호자-교사 간)
- 실시간 알림 기능
- 새 기록, 댓글 작성 시 관련 사용자에게 알림

### 6. 접근 제어
- 역할 기반 접근 제어 (ACL)
- 기록 가시성에 따른 권한 관리
- 관계 기반 데이터 공유 (teacher-guardian-person 연결)

### 7. 모바일 반응형 UI/UX
- 스마트폰, 태블릿, PC 지원
- Material Design 3 기반 디자인 시스템
- 한국어 최적화 (Noto Sans KR 폰트)

## 기술 스택

### Frontend
- React 18 with TypeScript
- Wouter (라우팅)
- TanStack Query v5 (데이터 페칭)
- Shadcn UI + Radix UI (컴포넌트 라이브러리)
- Tailwind CSS (스타일링)
- Lucide React (아이콘)
- React Hook Form + Zod (폼 validation)

### Backend
- Node.js + Express
- PostgreSQL (Neon) - 사용자, 기록, 댓글, 알림 데이터
- Drizzle ORM
- OpenAI GPT-5 (AI 감정 중립화)
- Replit Object Storage (파일 업로드)

### 통합
- Replit AI Integrations (OpenAI API 관리, 크레딧 청구)
- Replit Object Storage (이미지/동영상/파일 저장)
- PostgreSQL Database (데이터 영구 저장)

## 프로젝트 구조

```
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/ (Shadcn UI 컴포넌트)
│   │   │   ├── auth/ (로그인, 회원가입)
│   │   │   ├── records/ (기록 작성, 타임라인, 상세)
│   │   │   ├── emotion/ (감정 카드 선택기)
│   │   │   ├── comments/ (댓글 시스템)
│   │   │   ├── notifications/ (알림)
│   │   │   └── layout/ (헤더, 사이드바, 레이아웃)
│   │   ├── pages/ (라우트 페이지들)
│   │   ├── lib/ (유틸리티, queryClient)
│   │   └── App.tsx (메인 앱)
│   └── index.html
├── server/
│   ├── routes.ts (API 라우트)
│   ├── storage.ts (데이터베이스 접근 레이어)
│   ├── db.ts (Drizzle 설정)
│   ├── auth.ts (인증 미들웨어)
│   ├── ai.ts (OpenAI 감정 중립화 서비스)
│   ├── objectStorage.ts (파일 저장 서비스)
│   └── objectAcl.ts (파일 접근 제어)
├── shared/
│   └── schema.ts (공유 타입 및 데이터베이스 스키마)
└── design_guidelines.md (디자인 가이드라인)
```

## 데이터베이스 스키마

### Users (사용자)
- id, email, password, name, role, createdAt

### Records (기록)
- id, authorId, personId, content, contentOriginal, aiSuggestionApplied
- timeFlag, emotionCards, mediaUrls, fileUrls, visibility
- linkedRecordId (인과 관계), createdAt, updatedAt

### User Relationships (사용자 관계)
- id, teacherId, guardianId, personId, createdAt

### Comments (댓글)
- id, recordId, authorId, content, createdAt

### Notifications (알림)
- id, userId, type, title, message, recordId, isRead, createdAt

## 개발 우선순위

### Must (필수)
- ✅ 사용자 인증 및 역할 관리
- ✅ 기록 작성 시스템
- ✅ AI 감정 중립화
- ✅ 인과 시각화

### Should (중요)
- ✅ 댓글 및 피드백 시스템
- ✅ 실시간 알림
- ✅ 역할 기반 접근 제어

## 환경 변수

- `DATABASE_URL`: PostgreSQL 연결 문자열
- `AI_INTEGRATIONS_OPENAI_BASE_URL`: OpenAI API 베이스 URL (Replit 관리)
- `AI_INTEGRATIONS_OPENAI_API_KEY`: OpenAI API 키 (Replit 관리)
- `PUBLIC_OBJECT_SEARCH_PATHS`: 공개 객체 저장소 경로
- `PRIVATE_OBJECT_DIR`: 비공개 객체 저장소 디렉토리
- `SESSION_SECRET`: 세션 암호화 키

## 실행 방법

```bash
# 개발 서버 시작
npm run dev

# 데이터베이스 마이그레이션
npm run db:push
```

## Next Phase 기능 (향후 개발)

1. AI 기반 역량 프로필 생성 (F03.01)
   - 누적 기록 분석으로 집중력, 정리정돈, 협동력 등 역량 추출
   - 발달장애인 마이페이지

2. 포트폴리오 생성
   - PDF 다운로드
   - 취업 준비용 자료

3. 프로필 완성도 지표
   - 기록량, 역량 키워드 수 기반 80% 목표

4. 통계 리포트 및 성장 분석
   - 감정 변화 추이
   - 역량 발달 시각화

5. 다중 학생 관리
   - 교사가 여러 학생 담당 시
