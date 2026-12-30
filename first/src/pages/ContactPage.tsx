import { useState } from 'react'
import { ArrowUpRight, ExternalLink, Mail, MapPin, Send } from 'lucide-react'
import { GitHubIcon, LinkedInIcon } from '../components/BrandIcons'
import { useApi } from '../lib/api'
import type { BootstrapData } from '../lib/api'
import { useSeo } from '../lib/seo'
import { Breadcrumbs, SectionHeading } from '../components/UI'
import { EditorialMaskReveal } from '../components/ScrollMotion'
import { useToast } from '../context/useToast'

export default function ContactPage() {
  useSeo('Contact', 'Send a message to Vishal R. about software engineering opportunities, collaborations or technical questions.', '/contact')
  const { data } = useApi<BootstrapData>('/public/bootstrap', [])
  const { notify } = useToast()
  const p = data?.profile
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '', website: '' })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const validate = () => {
    if (form.name.trim().length < 2) return 'Please enter your name (at least 2 characters).'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) return 'Please enter a valid email address.'
    if (form.subject.trim().length < 2) return 'Please enter a subject.'
    if (form.message.trim().length < 10) return 'Please write a message of at least 10 characters.'
    return ''
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess(false)
    const validationError = validate()
    if (validationError) {
      setError(validationError)
      return
    }
    setSubmitting(true)
    try {
      const res = await fetch('/api/public/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const body = await res.json()
      if (!res.ok) throw new Error(body.error || 'Unable to send message.')
      setSuccess(true)
      setForm({ name: '', email: '', subject: '', message: '', website: '' })
      notify('Your message has been saved and received.')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to send message.'
      setError(message)
      notify(message, 'error')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="container page-shell" style={{ paddingBottom: 'clamp(3rem, 5vw, 4.5rem)' }}>
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Contact' }]} />
      <header className="page-masthead">
        <span className="eyebrow"><span className="dot" /> 09 / Contact</span>
        <EditorialMaskReveal>
          <h1 className="display-lg">Let&apos;s start a <span className="editorial">conversation.</span></h1>
        </EditorialMaskReveal>
        <p className="lead">{p?.availability || 'Open to entry-level software engineering opportunities in India and the UAE.'}</p>
      </header>

      <div className="asymmetric-wide">
        <section className="panel" style={{ padding: 'clamp(1.5rem, 3vw, 2.5rem)' }}>
          <SectionHeading kicker="Direct message" title="Send a note." description="Messages are stored securely in the portfolio database and forwarded via email when SMTP is enabled." />
          <form onSubmit={submit} noValidate style={{ display: 'grid', gap: '1rem' }}>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="contact-name">Name</label>
                <input id="contact-name" required minLength={2} maxLength={100} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your name" />
              </div>
              <div className="field">
                <label htmlFor="contact-email">Email</label>
                <input id="contact-email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" />
              </div>
              <div className="field full">
                <label htmlFor="contact-subject">Subject</label>
                <input id="contact-subject" required minLength={2} maxLength={160} value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="Opportunity, collaboration, or question" />
              </div>
              <div className="field full">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label htmlFor="contact-message">Message</label>
                  <span className="mono-label" style={{ fontSize: '0.58rem' }}>{form.message.length} / 4000</span>
                </div>
                <textarea id="contact-message" required minLength={10} maxLength={4000} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Tell me what you are working on…" />
              </div>
            </div>
            <div className="honeypot" aria-hidden="true">
              <label htmlFor="contact-website">Leave blank</label>
              <input id="contact-website" tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} />
            </div>
            {error && <div className="form-error" role="alert">{error}</div>}
            {success && <div className="form-success" role="status">Thank you — your message has been received and recorded.</div>}
            <div>
              <button className="btn btn-primary" type="submit" disabled={submitting}>
                <Send size={15} /> {submitting ? 'Sending…' : 'Send message'}
              </button>
            </div>
          </form>
        </section>

        <aside style={{ display: 'grid', gap: '1.25rem', alignContent: 'start' }}>
          <div className="panel-dark" style={{ padding: 'clamp(1.5rem, 3vw, 2.25rem)' }}>
            <span className="kicker dark"><span className="dot" /> Direct channels</span>
            <h2 className="display-md" style={{ fontSize: '2.1rem', marginTop: '0.75rem' }}>Reach me directly.</h2>
            <div style={{ display: 'grid', gap: '1rem', marginTop: '1.5rem' }}>
              <a href={`mailto:${p?.email || 'vishalr0585@gmail.com'}`} style={{ display: 'flex', gap: '0.8rem', alignItems: 'center', fontSize: '0.92rem' }}>
                <Mail size={17} color="#526DFF" /> {p?.email || 'vishalr0585@gmail.com'} <ArrowUpRight size={13} />
              </a>
              <a href={p?.linkedin || 'https://linkedin.com/in/vishalr-codes'} target="_blank" rel="noreferrer" style={{ display: 'flex', gap: '0.8rem', alignItems: 'center', fontSize: '0.92rem' }}>
                <LinkedInIcon width={17} height={17} color="#526DFF" /> LinkedIn <ExternalLink size={13} />
              </a>
              <a href={p?.github || 'https://github.com/vishalr-codes'} target="_blank" rel="noreferrer" style={{ display: 'flex', gap: '0.8rem', alignItems: 'center', fontSize: '0.92rem' }}>
                <GitHubIcon width={17} height={17} color="#526DFF" /> GitHub <ExternalLink size={13} />
              </a>
              <div style={{ display: 'flex', gap: '0.8rem', alignItems: 'center', fontSize: '0.92rem', color: 'rgba(245,241,232,0.75)' }}>
                <MapPin size={17} color="#D3A65C" /> {p?.location || 'Chennai, India · Open to UAE opportunities'}
              </div>
            </div>
          </div>
          <div className="panel" style={{ padding: '1.5rem' }}>
            <span className="mono-label">Resume</span>
            <p className="body-copy" style={{ fontSize: '0.88rem', marginTop: '0.5rem' }}>Prefer the full document? Download the verified resume PDF.</p>
            <a className="btn btn-outline btn-sm" style={{ marginTop: '1rem' }} href={p?.resumeUrl || '/resume/Vishal_Resume.pdf'} download>Download Resume PDF</a>
          </div>
        </aside>
      </div>
    </div>
  )
}
