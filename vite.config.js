import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// 링크 미리보기(카카오톡·밴드 등)는 오픈그래프 이미지를 전체 주소로 적어야 보인다.
// Vercel이 빌드할 때 알려 주는 배포 주소(VERCEL_PROJECT_PRODUCTION_URL)로 index.html의 __SITE_URL__을 바꾼다.
// 주소를 직접 정하려면 SITE_URL 환경 변수에 https://… 를 넣는다. 둘 다 없으면(내 PC) 상대 주소.
const siteUrl = () => {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/$/, '')
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  return ''
}

const siteUrlPlugin = () => ({
  name: 'site-url',
  transformIndexHtml: (html) => html.replaceAll('__SITE_URL__', siteUrl()),
})

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), siteUrlPlugin()],
})
