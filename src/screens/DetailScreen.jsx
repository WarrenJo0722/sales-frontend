import { useEffect, useState } from 'react'
import * as api from '../api/salesOrders'
import { isBranch, isHQ } from '../constants/users'
import StatusBadge from '../components/StatusBadge'
import StatusFlow from '../components/StatusFlow'

// 거절 사유 — 백엔드 RejectCause enum과 일치
const REJECT_CAUSES = [
  ['INSUFFICIENT_STOCK', '재고 부족'],
  ['POLICY_VIOLATION', '정책 위반'],
  ['DUPLICATE_REQUEST', '중복 요청'],
  ['OTHER', '기타'],
]

// 발주 상세 화면 — 헤더 + 상태 흐름 + 라인(재고) + 상태전이 버튼.
// ※ 백엔드 상세조회는 현재 '지점 전용'이라 본사 사용자는 403이 날 수 있음(그대로 노출 — 학습용).
export default function DetailScreen({ user, soNumber, onBack, onEdit }) {
  const [detail, setDetail] = useState(null)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)
  const [reject, setReject] = useState(null) // null | { cause, note }

  async function load() {
    setError(null)
    try {
      setDetail(await api.getSalesOrderDetail(soNumber))
    } catch (e) {
      setError(e.message)
      setDetail(null)
    }
  }

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [soNumber, user.sub])

  // 전이 실행 — 성공하면 상세 새로고침
  async function run(label, fn) {
    setBusy(true)
    setError(null)
    try {
      await fn()
      await load()
      alert(`${label} 완료`)
    } catch (e) {
      setError(`${label} 실패: ${e.message}`)
    } finally {
      setBusy(false)
    }
  }

  // 삭제는 성공 후 상세가 사라지므로 목록으로 이동
  async function runDelete() {
    if (!confirm('이 임시저장을 삭제할까요?')) return
    setBusy(true)
    setError(null)
    try {
      await api.deleteDraft(soNumber)
      alert('삭제 완료')
      onBack()
    } catch (e) {
      setError(`삭제 실패: ${e.message}`)
      setBusy(false)
    }
  }

  async function submitReject() {
    await run('거절', () => api.reject(soNumber, { rejectCause: reject.cause, rejectNote: reject.note }))
    setReject(null)
  }

  return (
    <div>
      <button className="btn ghost" onClick={onBack}>← 목록</button>

      {error && <p className="error">⚠ {error}</p>}

      {detail && (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '12px 0' }}>
            <h2 style={{ margin: 0 }}>{detail.soNumber}</h2>
            <StatusBadge status={detail.status} />
          </div>

          <div className="card"><StatusFlow current={detail.status} /></div>

          <div className="card">
            <Row k="출고창고" v={`${detail.fromWarehouseName || '-'} (${detail.fromWarehouseCode})`} />
            <Row k="메모" v={detail.note || '-'} />
            <Row k="품목/수량" v={`${detail.totalLineCount}종 / ${detail.totalItemQuantity}개`} />
          </div>

          <h3>라인</h3>
          <table className="table">
            <thead>
              <tr>
                <th>#</th><th>부품번호</th><th>부품명</th>
                <th style={{ textAlign: 'right' }}>단가</th><th style={{ textAlign: 'right' }}>수량</th>
                <th style={{ textAlign: 'right' }}>현재고/안전</th>
              </tr>
            </thead>
            <tbody>
              {detail.lines.map((l) => (
                <tr key={l.lineNo}>
                  <td>{l.lineNo}</td>
                  <td>{l.sku}</td>
                  <td>{l.nameSnapshot}</td>
                  <td style={{ textAlign: 'right' }}>{l.unitPriceSnapshot?.toLocaleString()}</td>
                  <td style={{ textAlign: 'right' }}>{l.quantity}</td>
                  <td style={{ textAlign: 'right', color: l.currentStock < l.safetyStock ? '#dc2626' : '#111827' }}>
                    {l.currentStock} / {l.safetyStock}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* ── 상태전이 버튼 ── */}
          <h3>가능한 액션</h3>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {buildActions(detail, user).map((a) => (
              <button
                key={a.label}
                className={`btn ${a.primary ? 'primary' : ''}`}
                disabled={busy}
                title={a.pending ? '백엔드 transition API 미구현 — 클릭 시 에러 날 수 있음' : ''}
                onClick={() => {
                  if (a.kind === 'edit') onEdit(detail.soNumber)
                  else if (a.kind === 'delete') runDelete()
                  else if (a.kind === 'reject') setReject({ cause: 'OTHER', note: '' })
                  else run(a.label, a.fn)
                }}
              >
                {a.label}{a.pending ? ' 🚧' : ''}
              </button>
            ))}
            {buildActions(detail, user).length === 0 && (
              <span style={{ color: '#9ca3af' }}>현재 상태/권한에서 가능한 액션 없음</span>
            )}
          </div>

          {/* 거절 사유 입력 패널 */}
          {reject && (
            <div className="card" style={{ marginTop: 12 }}>
              <b>거절 사유</b>
              <div style={{ display: 'flex', gap: 8, marginTop: 8, alignItems: 'flex-start' }}>
                <select value={reject.cause} onChange={(e) => setReject({ ...reject, cause: e.target.value })}>
                  {REJECT_CAUSES.map(([v, label]) => <option key={v} value={v}>{label}</option>)}
                </select>
                <textarea placeholder="상세 사유(선택)" rows={2} style={{ flex: 1 }}
                  value={reject.note} onChange={(e) => setReject({ ...reject, note: e.target.value })} />
              </div>
              <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
                <button className="btn primary" disabled={busy} onClick={submitReject}>거절 확정</button>
                <button className="btn ghost" onClick={() => setReject(null)}>닫기</button>
              </div>
            </div>
          )}

          <p style={{ color: '#9ca3af', fontSize: 12, marginTop: 8 }}>
            🚧 = 백엔드 transition API 미구현. 추가되면 그대로 동작합니다(프론트는 준비됨).
          </p>
        </>
      )}
    </div>
  )
}

// 상태 + 권한(+소속) 조합으로 가능한 액션 목록을 만든다.
// kind: 'run'(즉시 호출) | 'edit' | 'delete' | 'reject'(사유 패널)
// pending: 백엔드 미구현 표시(🚧)
function buildActions(detail, user) {
  const s = detail.status
  const hq = isHQ(user.role)
  const owner = isBranch(user.role) && user.tenancy === detail.fromWarehouseCode
  const actions = []

  if (s === 'DRAFT' && owner) {
    actions.push({ label: '수정', kind: 'edit' })                                  // ✅ updateDraft
    actions.push({ label: '제출', primary: true, kind: 'run', fn: () => api.submit(detail.soNumber) }) // ✅
    actions.push({ label: '삭제', kind: 'delete', pending: true })                 // 🚧
  }
  if (s === 'REQUESTED' && hq) {
    actions.push({ label: '승인', primary: true, kind: 'run', pending: true, fn: () => api.approve(detail.soNumber) }) // 🚧
    actions.push({ label: '거절', kind: 'reject', pending: true })                 // 🚧
  }
  if (s === 'REQUESTED' && owner) {
    actions.push({ label: '취소', kind: 'run', pending: true, fn: () => api.cancel(detail.soNumber) }) // 🚧
  }
  if (s === 'SHIPPED' && owner) {
    actions.push({ label: '입고확인', primary: true, kind: 'run', pending: true, fn: () => api.confirmDelivery(detail.soNumber) }) // 🚧
  }
  return actions
}

function Row({ k, v }) {
  return (
    <div style={{ display: 'flex', gap: 12, padding: '4px 0' }}>
      <span style={{ width: 90, color: '#6b7280', fontSize: 13 }}>{k}</span>
      <span>{v}</span>
    </div>
  )
}
