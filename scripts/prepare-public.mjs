import fs from 'node:fs'
import path from 'node:path'

const origin = (process.env.VITE_PUBLIC_URL || process.env.PUBLIC_URL || 'http://localhost:3001').replace(/\/$/, '')
const dist = path.resolve('first/dist')

for (const name of ['robots.txt', 'sitemap.xml']) {
  const file = path.join(dist, name)
  if (!fs.existsSync(file)) continue
  const content = fs.readFileSync(file, 'utf8').replaceAll('__SITE_ORIGIN__', origin)
  fs.writeFileSync(file, content)
  console.log(`[public] ${name} → ${origin}`)
}
