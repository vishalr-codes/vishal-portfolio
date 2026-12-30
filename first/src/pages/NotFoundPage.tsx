import { Link } from 'react-router-dom'
import { useSeo } from '../lib/seo'

export default function NotFoundPage() {
  useSeo('Page not found', 'The requested page does not exist.', '/404')
  return (
    <div className="container section" style={{ textAlign: 'center', paddingBlock: '8rem' }}>
      <span className="eyebrow"><span className="dot" /> 404 / Off the map</span>
      <h1 className="display-xl" style={{ marginTop: '1rem' }}>404</h1>
      <p className="lead" style={{ maxWidth: '42ch', margin: '1rem auto 2rem' }}>This route does not exist. Let&apos;s get you back to the work.</p>
      <Link className="btn btn-primary" to="/">Back to home</Link>
    </div>
  )
}
