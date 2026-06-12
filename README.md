# sales-frontend (발주 와이어프레임)

Sales(발주) 백엔드를 화면으로 확인/테스트하기 위한 **뼈대 프론트엔드**입니다.
공통 컴포넌트 구조와 합치기 전, API 동작을 눈으로 검증하는 용도예요.

## 실행

```bash
# 1. 백엔드(sales-backend)를 먼저 띄운다 (localhost:8080)
#    application.yaml에 mock-user, mock-item, mock-inventory 프로필 활성 필요
# 2. 프론트
npm install
npm run dev   # http://localhost:5173
```

> `vite.config.js`의 프록시가 `/api/*` 요청을 `localhost:8080`으로 넘겨 **CORS 없이** 동작합니다.
> 백엔드가 안 떠 있으면 목록이 에러로 표시됩니다(정상).

## 인증(임시)

JWT 도입 전이라 백엔드는 `X-User-Sub` 헤더로 사용자를 식별합니다.
우측 상단 **역할 전환기**로 사용자를 바꾸면 권한별 동작을 테스트할 수 있어요.
(BR001 지점매니저 / BR002 지점직원 / HQ001 본사 …)

## 구조 — 합칠 때 주목할 점

```
src/
├── api/              ★ 살아남을 자산 — 공통 컴포넌트에 그대로 이식
│   ├── client.js        공통 fetch 래퍼 (X-User-Sub 주입, 에러 처리)
│   └── salesOrders.js   엔드포인트별 함수 + 요청/응답 계약(주석)
├── constants/        status/users 메타데이터
├── components/       StatusBadge, StatusFlow, UserSwitcher
├── screens/          ⚠ 버려질 스캐폴드 — 공통 UI로 교체 예정
│   ├── ListScreen.jsx       목록 + 필터(키워드/상태/기간/지점)
│   ├── DetailScreen.jsx     상세 + 상태전이 버튼(승인/거절/입고확인/취소/삭제)
│   └── OrderFormScreen.jsx  발주 등록 + 수정 겸용
└── App.jsx           라이브러리 없는 단순 상태 라우터
```

**핸드오프 원칙:** UI(`screens/`)는 공통 컴포넌트로 갈아끼우되,
**`api/` 계층은 그대로 가져다 쓰면 됩니다.** 거기에 백엔드 계약이 다 문서화돼 있어요.

## 백엔드 구현 현황 (transition API)

| 액션 | 상태 |
|---|---|
| 목록/상세/등록/수정/제출 | ✅ 구현됨 (실제 동작) |
| 승인·거절·입고확인·취소·삭제 | 🚧 백엔드 미구현 — 프론트는 완성, 버튼에 🚧 표시 |

🚧 버튼도 **클릭하면 실제 API를 호출**합니다(지금은 404/405 에러). 백엔드에
transition API를 추가하면 프론트 수정 없이 바로 동작해요. 호출 함수와 경로는
`api/salesOrders.js` 하단에 이미 정의돼 있습니다.
