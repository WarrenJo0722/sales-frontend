import { USERS } from '../constants/users'

// 임시 인증 — JWT 도입 전까지 X-User-Sub 헤더로 사용자를 바꿔가며 권한별 동작을 테스트한다.
export default function UserSwitcher({ currentSub, onChange }) {
  return (
    <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
      <span style={{ color: '#6b7280' }}>현재 사용자</span>
      <select
        value={currentSub}
        onChange={(e) => onChange(e.target.value)}
        style={{ padding: '4px 8px', border: '1px solid #d1d5db', borderRadius: 6 }}
      >
        {USERS.map((u) => (
          <option key={u.sub} value={u.sub}>
            {u.label} ({u.sub})
          </option>
        ))}
      </select>
    </label>
  )
}
