import { useState } from 'react'
import { USERS } from './constants/users'
import { setCurrentUser } from './api/client'
import UserSwitcher from './components/UserSwitcher'
import ListScreen from './screens/ListScreen'
import DetailScreen from './screens/DetailScreen'
import OrderFormScreen from './screens/OrderFormScreen'

// 아주 단순한 상태 기반 라우터(라이브러리 없이).
// view = { name: 'list' } | { name: 'detail', soNumber } | { name: 'form', soNumber? }
//   form: soNumber 없으면 신규 등록, 있으면 수정
export default function App() {
  const [userSub, setUserSub] = useState(USERS[0].sub)
  const [view, setView] = useState({ name: 'list' })

  // 초기 1회 + 사용자 변경 시 API 클라이언트에 현재 사용자 반영
  setCurrentUser(userSub)
  const user = USERS.find((u) => u.sub === userSub)

  function changeUser(sub) {
    setUserSub(sub)
    setView({ name: 'list' }) // 권한 바뀌면 목록으로 리셋
  }

  return (
    <div className="app">
      <header className="topbar">
        <div>
          <b>Sales</b> <span style={{ color: '#9ca3af' }}>발주 와이어프레임</span>
        </div>
        <UserSwitcher currentSub={userSub} onChange={changeUser} />
      </header>

      <main className="content">
        {view.name === 'list' && (
          <ListScreen
            user={user}
            onOpenDetail={(soNumber) => setView({ name: 'detail', soNumber })}
            onOpenCreate={() => setView({ name: 'form' })}
          />
        )}
        {view.name === 'detail' && (
          <DetailScreen
            user={user}
            soNumber={view.soNumber}
            onBack={() => setView({ name: 'list' })}
            onEdit={(soNumber) => setView({ name: 'form', soNumber })}
          />
        )}
        {view.name === 'form' && (
          <OrderFormScreen
            soNumber={view.soNumber}
            onBack={() => setView({ name: 'list' })}
            onDone={(soNumber) => setView({ name: 'detail', soNumber })}
          />
        )}
      </main>
    </div>
  )
}
