// ─────────────────────────────────────────────────────────────
// API 호출 공통 계층
//
// 이 파일과 salesOrders.js는 "버려질 UI"가 아니라 "살아남을 자산"이다.
// 공통 컴포넌트 구조에 합칠 때, 화면(screens)은 갈아엎더라도 이 호출 계층은 그대로 이식하면 된다.
//
// 인증: 현재 백엔드는 임시로 `X-User-Sub` 헤더로 사용자를 식별한다(JWT 도입 전).
// setCurrentUser(sub)로 현재 사용자를 바꾸면 이후 모든 요청에 헤더가 자동 주입된다.
// ─────────────────────────────────────────────────────────────

const BASE = '/api' // vite.config.js의 프록시가 localhost:8080으로 전달

let currentUserSub = null

/** 역할 전환기에서 호출 — 이후 모든 요청의 X-User-Sub 헤더를 바꾼다. */
export function setCurrentUser(sub) {
  currentUserSub = sub
}

/** 백엔드 에러 응답(RFC 7807 ProblemDetail 형태 또는 단순 메시지)을 감싼 에러. */
export class ApiError extends Error {
  constructor(message, status, body) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.body = body
  }
}

async function request(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) }
  if (currentUserSub) headers['X-User-Sub'] = currentUserSub

  const res = await fetch(BASE + path, { ...options, headers })

  const text = await res.text()
  const body = text ? JSON.parse(text) : null

  if (!res.ok) {
    const message = body?.detail || body?.message || `HTTP ${res.status}`
    throw new ApiError(message, res.status, body)
  }
  return body
}

export const http = {
  get: (path) => request(path),
  post: (path, data) => request(path, { method: 'POST', body: JSON.stringify(data) }),
  put: (path, data) => request(path, { method: 'PUT', body: JSON.stringify(data) }),
  patch: (path, data) => request(path, { method: 'PATCH', body: data ? JSON.stringify(data) : undefined }),
  del: (path) => request(path, { method: 'DELETE' }),
}
