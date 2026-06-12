import { STATUS_META } from '../constants/status'

export default function StatusBadge({ status }) {
  const meta = STATUS_META[status] || { label: status, color: '#6b7280' }
  return (
    <span
      style={{
        display: 'inline-block',
        padding: '2px 8px',
        borderRadius: 10,
        fontSize: 12,
        fontWeight: 600,
        color: '#fff',
        background: meta.color,
        whiteSpace: 'nowrap',
      }}
    >
      {meta.label}
    </span>
  )
}
