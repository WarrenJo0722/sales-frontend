import { useEffect, useState } from 'react'
import { getSalesOrders } from '../api/salesOrders'
import { isBranch, isHQ } from '../constants/users'
import StatusBadge from '../components/StatusBadge'

// 본사 전용 지점 필터 옵션 (mock 창고 기준). 지점 사용자는 자기 지점으로 강제돼 이 필터가 무시됨.
const BRANCHES = [
  { code: '', name: '전체 지점' },
  { code: 'WH-BR-001', name: '강남 1지점' },
  { code: 'WH-BR-002', name: '분당 1지점' },
  { code: 'WH-BR-003', name: '부산 1지점' },
  { code: 'WH-BR-004', name: '대구 1지점' },
]

// 발주 목록 화면 — 필터/검색 + 테이블. 행 클릭 시 상세로 이동.
export default function ListScreen({ user, onOpenDetail, onOpenCreate }) {
  const [keyword, setKeyword] = useState('')
  const [statuses, setStatuses] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [branchCode, setBranchCode] = useState('')
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  async function load() {
    setLoading(true)
    setError(null)
    try {
      // branchCode는 본사만 의미 있음 — 지점 사용자면 보내지 않는다(어차피 서버가 무시).
      const res = await getSalesOrders({
        keyword, statuses, startDate, endDate, size: 20,
        branchCode: isHQ(user.role) ? branchCode : '',
      })
      setData(res)
    } catch (e) {
      setError(e.message)
      setData(null)
    } finally {
      setLoading(false)
    }
  }

  // 사용자(권한)가 바뀌면 목록 다시 조회
  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.sub])

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <h2 style={{ margin: 0 }}>발주 요청 목록</h2>
        {isBranch(user.role) && (
          <button className="btn primary" onClick={onOpenCreate}>+ 발주 등록</button>
        )}
      </div>

      {/* 필터 바 */}
      <div className="card" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'flex-end' }}>
        <Field label="키워드 (발주번호·부품명·부품번호)">
          <input value={keyword} onChange={(e) => setKeyword(e.target.value)}
            placeholder="예: 배터리, BRK, 0002" onKeyDown={(e) => e.key === 'Enter' && load()} />
        </Field>
        <Field label="상태 (콤마구분)">
          <input value={statuses} onChange={(e) => setStatuses(e.target.value)}
            placeholder="예: REQUESTED,SHIPPED" onKeyDown={(e) => e.key === 'Enter' && load()} />
        </Field>
        <Field label="시작일 (수정일 기준)">
          <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
        </Field>
        <Field label="종료일">
          <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
        </Field>
        {isHQ(user.role) && (
          <Field label="지점 (본사 전용)">
            <select value={branchCode} onChange={(e) => setBranchCode(e.target.value)}>
              {BRANCHES.map((b) => <option key={b.code} value={b.code}>{b.name}</option>)}
            </select>
          </Field>
        )}
        <button className="btn" onClick={load}>검색</button>
        <button className="btn ghost" onClick={() => { setKeyword(''); setStatuses(''); setStartDate(''); setEndDate(''); setBranchCode(''); setTimeout(load, 0) }}>초기화</button>
      </div>

      {loading && <p>불러오는 중…</p>}
      {error && <p className="error">⚠ {error}</p>}

      {data && (
        <>
          <p style={{ color: '#6b7280', fontSize: 13 }}>총 {data.totalElements}건</p>
          <table className="table">
            <thead>
              <tr>
                <th>발주번호</th><th>출고창고</th><th>요청자</th>
                <th>요청일</th><th style={{ textAlign: 'right' }}>품목/수량</th><th>상태</th>
              </tr>
            </thead>
            <tbody>
              {data.content.length === 0 && (
                <tr><td colSpan={6} style={{ textAlign: 'center', color: '#9ca3af' }}>결과 없음</td></tr>
              )}
              {data.content.map((o) => (
                <tr key={o.soNumber} className="row-link" onClick={() => onOpenDetail(o.soNumber)}>
                  <td><b>{o.soNumber}</b></td>
                  <td>{o.fromWarehouseName || o.fromWarehouseCode}</td>
                  <td>{o.requesterName || '-'}</td>
                  <td>{o.requestedAt ? o.requestedAt.slice(0, 10) : '-'}</td>
                  <td style={{ textAlign: 'right' }}>{o.itemCount}종 / {o.totalQuantity}개</td>
                  <td><StatusBadge status={o.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </div>
  )
}

function Field({ label, children }) {
  return (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12, color: '#6b7280' }}>
      {label}
      {children}
    </label>
  )
}
