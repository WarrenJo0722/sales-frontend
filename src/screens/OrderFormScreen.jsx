import { useEffect, useState } from 'react'
import * as api from '../api/salesOrders'

// 와이어프레임용 부품 후보(자동완성). 실제 검증은 백엔드 Item 서비스가 한다.
const SKU_SUGGESTIONS = [
  ['OIL-FLT-001', '오일필터'],
  ['AIR-FLT-002', '에어필터'],
  ['WPR-BLD-24', '와이퍼 블레이드 24인치'],
  ['BAT-12V-60', '배터리 12V 60Ah'],
  ['BRK-PAD-FR-001', '브레이크 패드(전)'],
  ['BRK-PAD-RR-001', '브레이크 패드(후)'],
  ['BRK-FLU-DOT4-1L', '브레이크 액 DOT4'],
  ['ENG-OIL-5W30-1L', '엔진오일 5W-30'],
]

// 발주 등록/수정 겸용 폼.
// - soNumber 없음 → 신규 임시저장(POST createDraft)
// - soNumber 있음 → 기존 DRAFT 수정(PUT updateDraft) — 둘 다 백엔드 구현됨 ✅
export default function OrderFormScreen({ soNumber, onBack, onDone }) {
  const editing = Boolean(soNumber)
  const [warehouse, setWarehouse] = useState(null) // { code, name }
  const [note, setNote] = useState('')
  const [lines, setLines] = useState([{ sku: '', quantity: 1 }])
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function init() {
      setLoading(true)
      setError(null)
      try {
        if (editing) {
          // 수정: 기존 상세를 불러와 폼을 채운다
          const d = await api.getSalesOrderDetail(soNumber)
          setWarehouse({ code: d.fromWarehouseCode, name: d.fromWarehouseName })
          setNote(d.note || '')
          setLines(d.lines.length ? d.lines.map((l) => ({ sku: l.sku, quantity: l.quantity })) : [{ sku: '', quantity: 1 }])
        } else {
          // 신규: 서버가 내 소속 창고를 내려줌
          const f = await api.getCreateForm()
          setWarehouse({ code: f.fromWarehouseCode, name: f.fromWarehouseName })
        }
      } catch (e) {
        setError(e.message)
      } finally {
        setLoading(false)
      }
    }
    init()
  }, [soNumber, editing])

  const setLine = (i, key, val) => setLines((ls) => ls.map((l, idx) => (idx === i ? { ...l, [key]: val } : l)))
  const addLine = () => setLines((ls) => [...ls, { sku: '', quantity: 1 }])
  const removeLine = (i) => setLines((ls) => ls.filter((_, idx) => idx !== i))

  async function save() {
    setBusy(true)
    setError(null)
    try {
      const body = {
        note,
        lines: lines.filter((l) => l.sku.trim()).map((l) => ({ sku: l.sku.trim(), quantity: Number(l.quantity) })),
      }
      const res = editing ? await api.updateDraft(soNumber, body) : await api.createDraft(body)
      const no = res?.soNumber || soNumber
      alert(`${editing ? '수정' : '임시저장'} 완료: ${no}`)
      onDone(no)
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <button className="btn ghost" onClick={onBack}>← 목록</button>
      <h2>{editing ? `발주 수정 (${soNumber})` : '발주 요청 등록 (임시저장)'}</h2>

      {error && <p className="error">⚠ {error}</p>}
      {loading && <p>불러오는 중…</p>}

      {!loading && (
        <>
          <div className="card">
            <Row k="출고창고" v={warehouse ? `${warehouse.name || '-'} (${warehouse.code})` : '-'} />
            <label style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 8 }}>
              <span style={{ fontSize: 12, color: '#6b7280' }}>메모 (선택)</span>
              <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} />
            </label>
          </div>

          <h3>발주 라인</h3>
          <datalist id="sku-list">
            {SKU_SUGGESTIONS.map(([sku, name]) => <option key={sku} value={sku}>{name}</option>)}
          </datalist>
          <table className="table">
            <thead><tr><th>부품번호(SKU)</th><th style={{ width: 120 }}>수량</th><th style={{ width: 60 }}></th></tr></thead>
            <tbody>
              {lines.map((l, i) => (
                <tr key={i}>
                  <td>
                    <input list="sku-list" value={l.sku} placeholder="SKU 입력"
                      onChange={(e) => setLine(i, 'sku', e.target.value)} style={{ width: '100%' }} />
                  </td>
                  <td>
                    <input type="number" min={1} value={l.quantity}
                      onChange={(e) => setLine(i, 'quantity', e.target.value)} style={{ width: '100%' }} />
                  </td>
                  <td><button className="btn ghost" onClick={() => removeLine(i)}>✕</button></td>
                </tr>
              ))}
            </tbody>
          </table>
          <button className="btn ghost" onClick={addLine}>+ 라인 추가</button>

          <div style={{ marginTop: 16 }}>
            <button className="btn primary" disabled={busy || !warehouse} onClick={save}>
              {editing ? '수정 저장' : '임시저장'}
            </button>
          </div>
        </>
      )}
    </div>
  )
}

function Row({ k, v }) {
  return (
    <div style={{ display: 'flex', gap: 12, padding: '4px 0' }}>
      <span style={{ width: 90, color: '#6b7280', fontSize: 13 }}>{k}</span>
      <span>{v}</span>
    </div>
  )
}
