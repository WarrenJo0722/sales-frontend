// 백엔드 MockSalesUserClient의 가짜 사용자들(임시 인증용).
// 역할 전환기에서 고르면 그 사용자의 X-User-Sub로 API를 호출한다.
export const USERS = [
  { sub: 'BR001', name: '이상철', role: 'BRANCH_MANAGER', tenancy: 'WH-BR-001', label: '이상철 · 강남1지점 매니저' },
  { sub: 'BR002', name: '정민수', role: 'BRANCH_STAFF', tenancy: 'WH-BR-001', label: '정민수 · 강남1지점 직원' },
  { sub: 'BR003', name: '한미영', role: 'BRANCH_STAFF', tenancy: 'WH-BR-002', label: '한미영 · 분당1지점 직원' },
  { sub: 'HQ001', name: '김영희', role: 'HQ_MANAGER', tenancy: 'HQ', label: '김영희 · 본사 매니저' },
  { sub: 'HQ002', name: '박철수', role: 'HQ_STAFF', tenancy: 'HQ', label: '박철수 · 본사 직원' },
  { sub: 'ADMIN', name: '관리자', role: 'ADMIN', tenancy: 'HQ', label: '관리자 · ADMIN' },
]

export const isBranch = (role) => role === 'BRANCH_MANAGER' || role === 'BRANCH_STAFF'
export const isHQ = (role) => role === 'ADMIN' || role === 'HQ_MANAGER' || role === 'HQ_STAFF'
