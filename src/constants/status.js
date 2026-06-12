// 발주 상태 메타데이터.
// 단순화 흐름:  DRAFT → REQUESTED → SHIPPED → DELIVERED  (+ 거절/취소)
// ※ APPROVED는 단순화로 제거 예정이지만, 현재 시드에 남아있을 수 있어 표시는 유지한다.
export const STATUS_META = {
  DRAFT: { label: '임시저장', color: '#6b7280' },
  REQUESTED: { label: '요청됨(승인대기)', color: '#2563eb' },
  APPROVED: { label: '승인됨(제거예정)', color: '#7c3aed' },
  SHIPPED: { label: '배송중(도착대기)', color: '#ea580c' },
  DELIVERED: { label: '도착완료', color: '#16a34a' },
  REJECTED: { label: '거절됨', color: '#dc2626' },
  CANCELED: { label: '취소됨', color: '#9ca3af' },
}

// 화면 상단 흐름 표시에 쓰는 메인 단계
export const FLOW = ['DRAFT', 'REQUESTED', 'SHIPPED', 'DELIVERED']
