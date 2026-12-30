import { Navigate } from 'react-router-dom'

/** Alias kept so legacy /experience bookmarks resolve to the verified About & Experience page. */
export default function ExperiencePage() {
  return <Navigate to="/about#experience" replace />
}
