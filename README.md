# 💌 Letter Backend

진심을 전하는 커뮤니티, Letter의 백엔드 서버입니다.

## 📋 기술 스택

- **Node.js** - 런타임 환경
- **TypeScript** - 타입 안전성
- **Express** - 웹 프레임워크
- **MongoDB** - 데이터베이스
- **Mongoose** - ODM
- **JWT** - 인증
- **Auth.js** - 소셜 로그인

## 🚀 시작하기

### 사전 요구사항

- Node.js 18.x 이상
- MongoDB 6.x 이상
- npm 또는 yarn

### 설치

```bash
# 의존성 설치
npm install

# 환경 변수 설정
cp .env.example .env
# .env 파일을 열어서 필요한 값들을 설정하세요

# TypeScript 컴파일
npm run build

# 개발 서버 실행 (tsx watch)
npm run dev

# 프로덕션 서버 실행
npm start
```

````
letter-backend/
├── src/
│   ├── config/          # 설정 파일
│   │   ├── database.ts  # MongoDB 연결 설정
│   │   └── index.ts     # 전체 설정
│   ├── models/          # Mongoose 스키마
│   │   ├── User.ts
│   │   ├── Story.ts
│   │   ├── OnlineLetter.ts
│   │   ├── OfflineLetter.ts
│   │   ├── Admin.ts
│   │   ├── ModerationLog.ts
│   │   ├── Notification.ts
│   │   └── Advertisement.ts
│   ├── routes/          # API 라우트
│   │   ├── auth.ts
│   │   ├── stories.ts
│   │   ├── letters.ts
│   │   ├── users.ts
│   │   ├── admin.ts
│   │   └── notifications.ts
│   ├── middleware/      # 미들웨어
│   │   ├── auth.ts
│   │   ├── adminAuth.ts
│   │   ├── errorHandler.ts
│   │   └── validator.ts
│   ├── types/           # TypeScript 타입 정의
│   │   ├── models.ts
│   │   └── index.ts
│   └── server.ts        # 진입점
├── dist/                # 컴파일된 JavaScript
├── package.json
├── tsconfig.json
├── .env.example
├── .gitignore
└── README.md
``` .env.example
├── .gitignore
└── README.md
````

## 🔌 API 엔드포인트

### 인증 (Auth)

- `POST /api/auth/register` - 회원가입
- `POST /api/auth/login` - 로그인

### 사연 (Stories)

- `POST /api/stories` - 사연 작성
- `GET /api/stories` - 사연 목록 조회
- `GET /api/stories/my` - 내 사연 목록
- `GET /api/stories/:id` - 사연 상세 조회
- `PUT /api/stories/:id` - 사연 수정
- `DELETE /api/stories/:id` - 사연 삭제

### 편지 (Letters)

- `POST /api/letters/online` - 온라인 편지 작성
- `PUT /api/letters/online/:id/send` - 편지 전송
- `PUT /api/letters/online/:id/cancel` - 편지 취소
- `GET /api/letters/online/sent` - 보낸 편지 목록
- `GET /api/letters/online/received` - 받은 편지 목록
- `GET /api/letters/offline/my` - 내 오프라인 편지 목록

### 사용자 (Users)

- `GET /api/users/me` - 내 정보 조회
- `PUT /api/users/me` - 내 정보 수정
- `PUT /api/users/me/address` - 주소 수정
- `PUT /api/users/me/preferences` - 설정 변경
- `DELETE /api/users/me` - 회원 탈퇴

### 알림 (Notifications)

- `GET /api/notifications` - 알림 목록
- `PUT /api/notifications/:id/read` - 알림 읽음 처리
- `PUT /api/notifications/read-all` - 모든 알림 읽음 처리
- `DELETE /api/notifications/:id` - 알림 삭제

### 관리자 (Admin)

- `POST /api/admin/auth/login` - 관리자 로그인
- `GET /api/admin/stories/pending` - 검수 대기 사연
- `PUT /api/admin/stories/:id/review` - 사연 검수
- `POST /api/admin/letters/offline` - 오프라인 편지 생성
- `GET /api/admin/letters/offline/pending` - 발송 대기 편지
- `PUT /api/admin/letters/offline/:id/delivery` - 배송 상태 업데이트
- `GET /api/admin/dashboard/stats` - 대시보드 통계

## 🗄️ 데이터베이스 설계

### 주요 컬렉션

- **User** - 사용자 정보 (주소 필수)
- **Story** - 사연
- **OnlineLetter** - 온라인 편지
- **OfflineLetter** - 오프라인 편지 (수기 작성)
- **Admin** - 관리자
- **ModerationLog** - 검수 기록
- **Notification** - 알림
- **Advertisement** - 광고

### 관계도

```
User
 ├─ Story (1:N)
 │    └─ OnlineLetter (1:N)
 │            └─ OfflineLetter (1:1)
 └─ OfflineLetter (1:N)
```

## 🔐 인증 및 권한

- **JWT** 기반 인증
- **Role-based Access Control** (관리자)
- **Permission-based Authorization** (관리자)

### 관리자 역할

- `super` - 모든 권한
- `writer` - 편지 작성 및 발송
- `moderator` - 사연 검수

## 📝 환경 변수

## 🛠️ 개발

````bash
# 개발 모드 (tsx watch - 자동 재시작)
npm run dev

# TypeScript 컴파일
npm run build

# 프로덕션 모드
npm start
```🛠️ 개발

```bash
# 개발 모드 (nodemon)
npm run dev

# 프로덕션 모드
npm start
````

## 📊 Version 0 MVP

현재 구현된 기능:

- ✅ 사용자 인증 및 회원가입
- ✅ 사연 작성 및 관리
- ✅ 온라인 편지 작성 및 전송
- ✅ 오프라인 편지 생성 및 배송 관리 (관리자)
- ✅ 사연 검수 시스템
- ✅ 알림 시스템
- ✅ 주소 관리 및 검증

## 🔜 향후 계획

- Version 1: 사용자 간 온라인 편지 교환
- Version 2: 감성 SNS 커뮤니티 기능
- 소셜 로그인 통합 (Kakao, Naver, Instagram)
- 파일 업로드 (편지지 이미지)
- 실시간 알림 (WebSocket)

## 📄 라이선스

ISC

## 👥 기여

Letter 프로젝트에 기여하고 싶으시다면 이슈를 열어주세요.

---

💌 **진심이 도착하는 순간을 만듭니다.**
