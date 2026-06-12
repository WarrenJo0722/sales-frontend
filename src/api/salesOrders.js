// ─────────────────────────────────────────────────────────────
// 발주(Sales Order) API 호출 모음
//
// 각 함수는 백엔드 SalesOrderController의 엔드포인트 1:1 매핑이다.
// 요청/응답 형태를 주석으로 문서화해 둔다(공통 컴포넌트 합칠 때 계약서 역할).
//
// ✅ = 백엔드 구현 완료 / 🚧 = 백엔드 미구현(전이 API는 submit() 패턴 복붙으로 추가 예정)
// ─────────────────────────────────────────────────────────────

import { http } from './client'

/**
 * ✅ 발주 목록 조회 (본사/지점 공통)
 * GET /api/sales-orders
 * @param {object} params - { keyword, statuses, branchCode, startDate, endDate, page, size }
 * @returns {Promise<{content:Array, page:number, size:number, totalElements:number, totalPages:number}>}
 *   content[]: { soNumber, fromWarehouseCode, fromWarehouseName, requesterName,
 *                requestedAt, itemCount, totalQuantity, status }
 */
export function getSalesOrders(params = {}) {
  const q = new URLSearchParams()
  if (params.keyword) q.set('keyword', params.keyword)
  if (params.statuses) q.set('statuses', params.statuses) // 콤마구분 예: "REQUESTED,SHIPPED"
  if (params.branchCode) q.set('branchCode', params.branchCode)
  if (params.startDate) q.set('startDate', params.startDate)
  if (params.endDate) q.set('endDate', params.endDate)
  q.set('page', params.page ?? 0)
  q.set('size', params.size ?? 20)
  return http.get(`/sales-orders?${q.toString()}`)
}

/**
 * ✅ 발주 상세 조회 (지점 전용 — 본인 창고만)
 * GET /api/sales-orders/{soNumber}
 * @returns {Promise<{ soNumber, fromWarehouseCode, fromWarehouseName, status, note,
 *   totalLineCount, totalItemQuantity,
 *   lines: Array<{ lineNo, sku, nameSnapshot, unitPriceSnapshot, unitSnapshot,
 *                  quantity, fulfilledQuantity, currentStock, safetyStock }> }>}
 */
export function getSalesOrderDetail(soNumber) {
  return http.get(`/sales-orders/${soNumber}`)
}

/**
 * ✅ 발주 등록 폼 컨텍스트 (지점 전용) — 서버가 내 소속 창고를 내려줌
 * GET /api/sales-orders/form
 * @returns {Promise<{ fromWarehouseCode, fromWarehouseName }>}
 */
export function getCreateForm() {
  return http.get('/sales-orders/form')
}

/**
 * ✅ 발주 임시저장 생성 (지점 전용, DRAFT)
 * POST /api/sales-orders
 * @param {{ note?:string, lines:Array<{sku:string, quantity:number}> }} body
 * @returns {Promise<SalesOrderResponse>} - soNumber, status='DRAFT', totalAmount 등
 */
export function createDraft(body) {
  return http.post('/sales-orders', body)
}

/**
 * ✅ 발주 임시저장 수정 (지점 전용, DRAFT만) — 라인 통째 교체
 * PUT /api/sales-orders/{soNumber}
 */
export function updateDraft(soNumber, body) {
  return http.put(`/sales-orders/${soNumber}`, body)
}

/**
 * ✅ 발주 제출 (지점 매니저, DRAFT → REQUESTED)
 * PATCH /api/sales-orders/{soNumber}/submit
 */
export function submit(soNumber) {
  return http.patch(`/sales-orders/${soNumber}/submit`)
}

// ───────── 아래는 백엔드 미구현(🚧). 백엔드에 transition API 추가하면 바로 동작 ─────────
// submit()와 동일한 패턴(조회→권한체크→상태체크→상태변경)으로 백엔드에 추가 예정.
// 엔드포인트 경로는 제안값이며, 백엔드 구현 시 맞추면 된다.

/** 🚧 발주 승인 (본사, REQUESTED → SHIPPED) — 내부적으로 본사창고 출고(인벤토리) 호출 */
export function approve(soNumber) {
  return http.patch(`/sales-orders/${soNumber}/approve`)
}

/** 🚧 발주 거절 (본사, REQUESTED → REJECTED) — body: { rejectCause, rejectNote } */
export function reject(soNumber, body) {
  return http.patch(`/sales-orders/${soNumber}/reject`, body)
}

/** 🚧 입고 확인 (지점, SHIPPED → DELIVERED) — 내부적으로 지점창고 입고(인벤토리) 호출 */
export function confirmDelivery(soNumber) {
  return http.patch(`/sales-orders/${soNumber}/deliver`)
}

/** 🚧 요청 취소 (지점, DRAFT·REQUESTED → CANCELED) */
export function cancel(soNumber) {
  return http.patch(`/sales-orders/${soNumber}/cancel`)
}

/** 🚧 임시저장 삭제 (지점, DRAFT만) */
export function deleteDraft(soNumber) {
  return http.del(`/sales-orders/${soNumber}`)
}
