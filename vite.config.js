import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// 백엔드(Spring, localhost:8080)로 프록시 → 브라우저에서 같은 출처처럼 보여 CORS 회피.
// 프론트는 항상 '/api/...'로만 호출하면 됨. 운영 배포 시엔 이 프록시 대신 실제 게이트웨이를 쓴다.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://localhost:8080',
    },
  },
})
