import { db } from './db.mjs'

const USERNAME = 'vishalr-codes'
const TTL_MS = 6 * 60 * 60 * 1000

function getCache() {
  const row = db.prepare("SELECT value_json FROM site_settings WHERE key = 'github_cache'").get()
  if (!row) return null
  try { return JSON.parse(row.value_json) } catch { return null }
}

function setCache(payload) {
  db.prepare(`INSERT INTO site_settings (key, value_json) VALUES ('github_cache', ?)
    ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json`).run(JSON.stringify(payload))
}

export async function fetchGitHub(force = false) {
  const cached = getCache()
  if (!force && cached && Date.now() - new Date(cached.fetchedAt).getTime() < TTL_MS) {
    return { ...cached, stale: false }
  }

  const headers = {
    'User-Agent': 'vishalr-portfolio',
    Accept: 'application/vnd.github+json',
  }
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`

  try {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 8000)
    const [userRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/users/${USERNAME}`, { headers, signal: controller.signal }),
      fetch(`https://api.github.com/users/${USERNAME}/repos?per_page=100&sort=updated`, { headers, signal: controller.signal }),
    ])
    clearTimeout(timer)
    if (!userRes.ok || !reposRes.ok) throw new Error(`GitHub API responded ${userRes.status}/${reposRes.status}`)
    const [user, repos] = await Promise.all([userRes.json(), reposRes.json()])
    const payload = {
      username: USERNAME,
      profile: {
        login: user.login,
        name: user.name,
        bio: user.bio,
        location: user.location,
        htmlUrl: user.html_url,
        publicRepos: user.public_repos,
        createdAt: user.created_at,
      },
      repos: (Array.isArray(repos) ? repos : [])
        .filter((r) => !r.fork && !r.archived)
        .map((r) => ({
          name: r.name,
          description: r.description || '',
          language: r.language || null,
          stars: r.stargazers_count || 0,
          forks: r.forks_count || 0,
          htmlUrl: r.html_url,
          homepage: r.homepage || '',
          updatedAt: r.updated_at,
          createdAt: r.created_at,
          topics: r.topics || [],
          size: r.size || 0,
        })),
      fetchedAt: new Date().toISOString(),
      stale: false,
      unavailable: false,
    }
    setCache(payload)
    return payload
  } catch (error) {
    if (cached) return { ...cached, stale: true, unavailable: false, error: error.message }
    return {
      username: USERNAME,
      profile: null,
      repos: [],
      fetchedAt: null,
      stale: true,
      unavailable: true,
      error: 'GitHub API is temporarily unavailable.',
    }
  }
}
