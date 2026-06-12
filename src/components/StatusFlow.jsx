import { FLOW, STATUS_META } from '../constants/status'

// 현재 상태가 흐름의 어디인지 보여주는 단순 단계 표시.
export default function StatusFlow({ current }) {
  const currentIdx = FLOW.indexOf(current)
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap' }}>
      {FLOW.map((s, i) => {
        const done = currentIdx >= 0 && i <= currentIdx
        return (
          <span key={s} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <span
              style={{
                padding: '2px 8px',
                borderRadius: 10,
                fontSize: 12,
                fontWeight: 600,
                color: done ? '#fff' : '#9ca3af',
                background: done ? STATUS_META[s].color : '#f3f4f6',
                border: i === currentIdx ? '2px solid #111827' : '2px solid transparent',
              }}
            >
              {STATUS_META[s].label}
            </span>
            {i < FLOW.length - 1 && <span style={{ color: '#d1d5db' }}>→</span>}
          </span>
        )
      })}
    </div>
  )
}
