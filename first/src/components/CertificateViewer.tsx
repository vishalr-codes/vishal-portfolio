import { useEffect, useRef, useState } from 'react'
import { Download, ExternalLink, Minus, Plus, ShieldCheck } from 'lucide-react'
import type { Certificate } from '../lib/api'
import { formatBytes, formatDate } from '../lib/api'
import { Modal } from './UI'
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

export default function CertificateViewer({ certificate, onClose }: { certificate: Certificate | null; onClose: () => void }) {
  const [zoom, setZoom] = useState(1)
  const [page, setPage] = useState(1)
  const [pageCount, setPageCount] = useState(1)
  const [pdfError, setPdfError] = useState('')
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pdfRef = useRef<import('pdfjs-dist').PDFDocumentProxy | null>(null)
  const renderTaskRef = useRef<import('pdfjs-dist').RenderTask | null>(null)
  const isImage = certificate?.fileType.startsWith('image/')
  const fileUrl = certificate?.fileUrl || ''
  const isPdf = certificate?.fileType === 'application/pdf'

  useEffect(() => {
    if (!certificate || !isPdf || !fileUrl) return
    let cancelled = false
    let loadingTask: import('pdfjs-dist').PDFDocumentLoadingTask | null = null
    void (async () => {
      try {
        const pdfjs = await import('pdfjs-dist')
        pdfjs.GlobalWorkerOptions.workerSrc = pdfWorkerUrl
        loadingTask = pdfjs.getDocument({ url: fileUrl })
        const pdf = await loadingTask.promise
        if (cancelled) {
          void loadingTask.destroy()
          return
        }
        pdfRef.current = pdf
        setPageCount(pdf.numPages)
        setPage(1)
      } catch {
        if (!cancelled) setPdfError('This PDF could not be rendered by the in-app viewer. You can still download it above.')
      }
    })()
    return () => {
      cancelled = true
      renderTaskRef.current?.cancel()
      void loadingTask?.destroy()
      pdfRef.current = null
    }
  }, [certificate, isPdf, fileUrl])

  useEffect(() => {
    if (!isPdf || !pdfRef.current || !canvasRef.current) return
    let cancelled = false
    renderTaskRef.current?.cancel()
    void (async () => {
      try {
        const pdfPage = await pdfRef.current!.getPage(page)
        if (cancelled) return
        const viewport = pdfPage.getViewport({ scale: 1.25 * zoom })
        const canvas = canvasRef.current
        if (!canvas) return
        const context = canvas.getContext('2d')
        if (!context) return
        canvas.width = Math.ceil(viewport.width)
        canvas.height = Math.ceil(viewport.height)
        const task = pdfPage.render({ canvas: canvas, canvasContext: context, viewport })
        renderTaskRef.current = task
        await task.promise
      } catch (err) {
        const name = err instanceof Error ? err.name : ''
        if (!cancelled && name !== 'RenderingCancelledException') {
          setPdfError('This PDF page could not be rendered.')
        }
      }
    })()
    return () => {
      cancelled = true
      renderTaskRef.current?.cancel()
    }
  }, [isPdf, page, zoom])

  useEffect(() => {
    if (!isPdf || pageCount <= 1) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') setPage((p) => Math.max(1, p - 1))
      else if (e.key === 'ArrowRight') setPage((p) => Math.min(pageCount, p + 1))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isPdf, pageCount])

  return (
    <Modal open={Boolean(certificate)} onClose={onClose} label={certificate?.title || 'Certificate viewer'}>
      {certificate && (
        <div className="viewer" onClick={(e) => e.stopPropagation()}>
          <div className="viewer-main">
            <div className="viewer-toolbar">
              <span className="mono-label" style={{ color: 'var(--cream)' }}>DOCUMENT VERIFICATION VIEWER</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
                {isPdf && pageCount > 1 && (
                  <>
                    <button type="button" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>Prev</button>
                    <span className="mono-label" style={{ color: 'var(--cream)', minWidth: 64, textAlign: 'center' }}>{page} / {pageCount}</span>
                    <button type="button" onClick={() => setPage((p) => Math.min(pageCount, p + 1))} disabled={page === pageCount}>Next</button>
                  </>
                )}
                <button type="button" onClick={() => setZoom((z) => Math.max(0.6, Number((z - 0.15).toFixed(2))))} aria-label="Zoom out"><Minus size={13} /></button>
                <span className="mono-label" style={{ color: 'var(--cream)', minWidth: 44, textAlign: 'center' }}>{Math.round(zoom * 100)}%</span>
                <button type="button" onClick={() => setZoom((z) => Math.min(2, Number((z + 0.15).toFixed(2))))} aria-label="Zoom in"><Plus size={13} /></button>
                <button type="button" onClick={() => setZoom(1)}>Reset</button>
                <a className="btn btn-light btn-sm" href={fileUrl} download={certificate.fileName || undefined} style={{ textDecoration: 'none' }}>
                  <Download size={13} /> Download
                </a>
              </div>
            </div>
            <div className="viewer-stage" style={{ '--zoom': zoom } as React.CSSProperties}>
              {fileUrl ? (
                isImage
                  ? <img src={fileUrl} alt={`${certificate.title} certificate`} />
                  : isPdf
                    ? (
                      <div className="pdf-canvas-wrap">
                        <canvas ref={canvasRef} aria-label={`${certificate.title} PDF page ${page}`} />
                        {pdfError && <div className="form-error" role="alert">{pdfError}</div>}
                      </div>
                    )
                    : <div className="panel" style={{ padding: '2rem' }}>Unsupported document format.</div>
              ) : (
                <div className="panel" style={{ padding: '2rem', textAlign: 'center' }}>
                  <p className="body-copy">No document file is attached to this credential yet.</p>
                </div>
              )}
            </div>
          </div>
          <aside className="viewer-side">
            <div>
              <span className="mono-label" style={{ color: 'var(--blue)' }}>Credential details</span>
              <h3 style={{ marginTop: '0.6rem' }}>{certificate.title}</h3>
            </div>
            <div className="meta-row"><span>Issuer</span><strong>{certificate.issuer}</strong></div>
            <div className="meta-row"><span>Issue date</span><strong>{formatDate(certificate.issueDate)}</strong></div>
            <div className="meta-row"><span>Credential ID</span><strong>{certificate.credentialId || 'Not listed on document'}</strong></div>
            <div className="meta-row"><span>Category</span><strong>{certificate.category}</strong></div>
            {certificate.skills.length > 0 && (
              <div className="meta-row"><span>Skills</span><div className="stack-row" style={{ marginTop: '0.4rem' }}>{certificate.skills.map((s) => <span className="tag" key={s}>{s}</span>)}</div></div>
            )}
            {certificate.description && <div className="meta-row"><span>Notes</span><p className="body-copy" style={{ fontSize: '0.82rem', marginTop: '0.3rem' }}>{certificate.description}</p></div>}
            <div className="meta-row"><span>File</span><strong>{certificate.fileName || '—'}</strong><span style={{ marginTop: '0.3rem' }}>{formatBytes(certificate.fileSize)}</span></div>
            <div style={{ marginTop: 'auto', display: 'grid', gap: '0.6rem' }}>
              <a className="btn btn-outline btn-sm" href={`/api/public/certificates/${certificate.id}/verify`} target="_blank" rel="noreferrer">
                <ShieldCheck size={14} /> Registry verification JSON
              </a>
              {certificate.credentialUrl && (
                <a className="btn btn-outline btn-sm" href={certificate.credentialUrl} target="_blank" rel="noreferrer">
                  <ExternalLink size={14} /> Issuer verification link
                </a>
              )}
            </div>
          </aside>
        </div>
      )}
    </Modal>
  )
}
