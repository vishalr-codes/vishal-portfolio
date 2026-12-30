import { useEffect, useState } from 'react'

export interface Profile {
  name: string
  headline: string
  roles: string[]
  intro: string
  background: string
  philosophy: string
  interests: string[]
  aspirations: string
  email: string
  linkedin: string
  github: string
  location: string
  availability: string
  resumeUrl: string
}

export interface Project {
  id: number
  slug: string
  title: string
  category: string
  summary: string
  problem: string
  solution: string
  features: string[]
  stack: string[]
  architecture: string[]
  challenges: string
  learnings: string
  githubUrl: string
  demoUrl: string
  accent: string
  visual: string
  status: string
  featured: boolean
  sortOrder: number
  updatedAt: string
}

export interface Certificate {
  id: number
  slug: string
  title: string
  issuer: string
  issueDate: string
  credentialId: string
  credentialUrl: string
  category: string
  skills: string[]
  description: string
  fileUrl: string
  fileName: string
  fileType: string
  fileSize: number
  featured: boolean
  status: string
  sortOrder: number
  createdAt: string
  updatedAt: string
}

export interface Skill {
  id: number
  name: string
  category: string
  level: string
  description: string
  relatedProjects: string[]
  sortOrder: number
  status: string
}

export interface Education {
  id: number
  type: string
  title: string
  organization: string
  period: string
  description: string
  technologies: string[]
  responsibilities: string[]
  skills: string[]
  mediaUrl: string
  sortOrder: number
}

export interface Internship {
  id: number
  type: string
  title: string
  organization: string
  location: string
  period: string
  description: string
  responsibilities: string[]
  skills: string[]
  mediaUrl: string
  sortOrder: number
}

export interface Achievement {
  id: number
  title: string
  category: string
  date: string
  description: string
  issuer: string
  link: string
  featured: boolean
  sortOrder: number
}

export interface JourneyStep {
  id: number
  label: string
  title: string
  description: string
  period: string
  sortOrder: number
}

export interface BootstrapData {
  profile: Profile
  settings: Record<string, string[] | string>
  counts: Record<string, number>
}

export interface GitHubRepo {
  name: string
  description: string
  language: string | null
  stars: number
  forks: number
  htmlUrl: string
  homepage: string
  updatedAt: string
  createdAt: string
  topics: string[]
  size: number
}

export interface GitHubData {
  username: string
  profile: {
    login: string
    name: string | null
    bio: string | null
    location: string | null
    htmlUrl: string
    publicRepos: number
    createdAt: string
  } | null
  repos: GitHubRepo[]
  fetchedAt: string | null
  stale: boolean
  unavailable: boolean
  error?: string
}

export class ApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api${path}`, {
    credentials: 'same-origin',
    ...init,
    headers: {
      ...(init?.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...init?.headers,
    },
  })
  let data: unknown = null
  try { data = await res.json() } catch { /* non-json response */ }
  if (!res.ok) {
    const message = (data as { error?: string } | null)?.error || `Request failed (${res.status})`
    throw new ApiError(message, res.status)
  }
  return data as T
}

export function useApi<T>(path: string | null, deps: unknown[] = []) {
  const depKey = JSON.stringify(deps)
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(Boolean(path))
  const [error, setError] = useState<string | null>(null)

  const reload = async () => {
    if (!path) return
    setLoading(true)
    setError(null)
    try {
      setData(await apiFetch<T>(path))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load data.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!path) return
    let cancelled = false
    void (async () => {
      try {
        const result = await apiFetch<T>(path)
        if (!cancelled) { setData(result); setError(null) }
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Unable to load data.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => { cancelled = true }
  }, [path, depKey])

  return { data, loading, error, reload, setData }
}

export function formatDate(value: string): string {
  if (!value) return 'Not specified'
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return value
  return parsed.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
}

export function formatBytes(bytes: number): string {
  if (!bytes) return '—'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}
