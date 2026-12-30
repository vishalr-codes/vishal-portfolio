import { FileCheck2 } from 'lucide-react'

const ISSUER_META: Array<{ match: RegExp; code: string; accent: string }> = [
  { match: /oracle/i, code: 'ORC', accent: '#D77C71' },
  { match: /microsoft|linkedin/i, code: 'MS·IN', accent: '#526DFF' },
  { match: /deloitte|forage/i, code: 'DLT', accent: '#48BDB4' },
  { match: /wipro/i, code: 'WPR', accent: '#9876D5' },
  { match: /infosys/i, code: 'INF', accent: '#526DFF' },
  { match: /aws/i, code: 'AWS', accent: '#D3A65C' },
  { match: /novitech/i, code: 'NVT', accent: '#48BDB4' },
  { match: /nptel/i, code: 'NPT', accent: '#D3A65C' },
  { match: /cappricio/i, code: 'CSC', accent: '#9876D5' },
]

function getIssuerMeta(issuer: string) {
  return ISSUER_META.find((m) => m.match.test(issuer)) || { code: issuer.slice(0, 3).toUpperCase(), accent: '#526DFF' }
}

/** Bespoke architectural SVG preview for each verified project (zero external images required). */
export function ProjectArtwork({
  visual,
  title,
  accent = '#526DFF',
  dark = false,
}: {
  visual: string
  title: string
  accent?: string
  dark?: boolean
}) {
  const stroke = dark ? 'rgba(245,241,232,0.22)' : 'rgba(28,28,28,0.16)'
  const faint = dark ? 'rgba(245,241,232,0.08)' : 'rgba(28,28,28,0.06)'
  const bg = dark
    ? `radial-gradient(circle at 72% 28%, ${accent}38, transparent 62%), linear-gradient(145deg, #242422, #181817)`
    : `radial-gradient(circle at 72% 28%, ${accent}28, transparent 60%), linear-gradient(140deg, #EBE2D3, #F8F4EC)`

  return (
    <div className="project-visual" style={{ background: bg, '--accent': accent } as React.CSSProperties}>
      <svg viewBox="0 0 360 200" className="project-art-svg" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
        <defs>
          <pattern id={`grid-${visual}`} width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke={faint} strokeWidth="0.8" />
          </pattern>
        </defs>
        <rect width="360" height="200" fill={`url(#grid-${visual})`} />

        {visual === 'recallmap' && (
          <g>
            <circle cx="180" cy="100" r="68" fill="none" stroke={stroke} strokeDasharray="4 4" />
            <circle cx="180" cy="100" r="42" fill="none" stroke={accent} strokeOpacity="0.45" strokeWidth="1.2" />
            <path d="M90 100 L180 100 L262 58 M180 100 L262 142 M180 100 L180 34 M120 156 L180 100" stroke={accent} strokeWidth="1.4" strokeOpacity="0.7" fill="none" />
            {[[90, 100], [262, 58], [262, 142], [180, 34], [120, 156]].map(([cx, cy], i) => (
              <circle key={i} cx={cx} cy={cy} r="6.5" fill={dark ? '#1C1C1C' : '#FBF8F1'} stroke={accent} strokeWidth="2" />
            ))}
            <circle cx="180" cy="100" r="14" fill={accent} />
            <circle cx="180" cy="100" r="5" fill="#FBF8F1" />
          </g>
        )}

        {visual === 'bloodlink' && (
          <g>
            <path d="M72 130 Q180 28 288 130" fill="none" stroke={accent} strokeOpacity="0.55" strokeWidth="1.5" />
            <path d="M72 130 Q180 185 288 130" fill="none" stroke={stroke} strokeDasharray="3 4" />
            <path d="M180 56 C158 88 150 106 150 118 A30 30 0 0 0 210 118 C210 106 202 88 180 56 Z" fill={accent} fillOpacity="0.18" stroke={accent} strokeWidth="2" />
            <path d="M180 106 V132 M167 119 H193" stroke={accent} strokeWidth="2.5" strokeLinecap="round" />
            {[[72, 130], [288, 130], [116, 72], [244, 72]].map(([cx, cy], i) => (
              <circle key={i} cx={cx} cy={cy} r="5.5" fill={dark ? '#1C1C1C' : '#FBF8F1'} stroke={accent} strokeWidth="1.8" />
            ))}
          </g>
        )}

        {visual === 'careerx' && (
          <g>
            <path d="M46 156 C110 156, 118 118, 178 112 C236 106, 248 56, 314 48" fill="none" stroke={accent} strokeWidth="2.2" />
            <path d="M46 170 C128 164, 152 134, 210 128 C258 122, 276 82, 320 74" fill="none" stroke={stroke} strokeWidth="1.2" strokeDasharray="4 4" />
            {[[76, 152, 5], [134, 128, 6], [194, 108, 7], [254, 72, 6], [308, 49, 9]].map(([cx, cy, r], i) => (
              <g key={i}>
                <circle cx={cx} cy={cy} r={r} fill={i === 4 ? accent : (dark ? '#1C1C1C' : '#FBF8F1')} stroke={accent} strokeWidth="2" />
              </g>
            ))}
            <rect x="266" y="130" width="58" height="32" rx="3" fill="none" stroke={stroke} />
            <line x1="276" y1="142" x2="314" y2="142" stroke={accent} strokeWidth="2" strokeOpacity="0.6" />
            <line x1="276" y1="151" x2="300" y2="151" stroke={stroke} strokeWidth="1.5" />
          </g>
        )}

        {visual === 'isl' && (
          <g>
            <rect x="112" y="34" width="136" height="132" rx="6" fill="none" stroke={stroke} strokeDasharray="5 4" />
            <path d="M180 146 L154 118 L138 92 M180 146 L166 96 L158 58 M180 146 L180 86 L182 50 M180 146 L196 94 L204 58 M180 146 L210 112 L226 86" stroke={accent} strokeWidth="1.8" strokeOpacity="0.75" fill="none" />
            {[[180, 146], [154, 118], [138, 92], [166, 96], [158, 58], [180, 86], [182, 50], [196, 94], [204, 58], [210, 112], [226, 86]].map(([cx, cy], i) => (
              <circle key={i} cx={cx} cy={cy} r={i === 0 ? 5.5 : 3.5} fill={accent} />
            ))}
            <path d="M72 82 V118 M84 70 V130 M276 70 V130 M288 82 V118" stroke={accent} strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />
          </g>
        )}

        {visual === 'ztna' && (
          <g>
            {[74, 54, 34].map((r, i) => (
              <polygon
                key={r}
                points={`180,${100 - r} ${180 + r * 0.87},${100 - r * 0.5} ${180 + r * 0.87},${100 + r * 0.5} 180,${100 + r} ${180 - r * 0.87},${100 + r * 0.5} ${180 - r * 0.87},${100 - r * 0.5}`}
                fill={i === 2 ? `${accent}24` : 'none'}
                stroke={i === 0 ? stroke : accent}
                strokeWidth={i === 2 ? 2 : 1.2}
                strokeDasharray={i === 1 ? '4 4' : undefined}
              />
            ))}
            <rect x="171" y="96" width="18" height="15" rx="2" fill={accent} />
            <path d="M174 96 V90 A6 6 0 0 1 186 90 V96" fill="none" stroke={accent} strokeWidth="2" />
          </g>
        )}

        {visual === 'health' && (
          <g>
            <rect x="82" y="48" width="196" height="104" rx="4" fill="none" stroke={stroke} />
            <line x1="82" y1="78" x2="278" y2="78" stroke={stroke} />
            <line x1="146" y1="48" x2="146" y2="152" stroke={stroke} />
            <rect x="100" y="96" width="28" height="28" rx="4" fill={`${accent}25`} stroke={accent} strokeWidth="1.5" />
            <path d="M114 103 V117 M107 110 H121" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
            <line x1="164" y1="100" x2="254" y2="100" stroke={accent} strokeWidth="2" strokeOpacity="0.7" />
            <line x1="164" y1="116" x2="232" y2="116" stroke={stroke} strokeWidth="2" />
            <line x1="164" y1="132" x2="210" y2="132" stroke={stroke} strokeWidth="2" />
            <circle cx="256" cy="63" r="4" fill={accent} />
          </g>
        )}

        {visual === 'plant' && (
          <g>
            <rect x="104" y="34" width="152" height="132" rx="4" fill="none" stroke={stroke} />
            <path d="M180 152 C142 132 134 88 180 48 C226 88 218 132 180 152 Z" fill={`${accent}22`} stroke={accent} strokeWidth="1.8" />
            <path d="M180 152 V56 M180 120 L158 102 M180 100 L204 82 M180 86 L164 72" stroke={accent} strokeWidth="1.4" strokeOpacity="0.8" />
            <path d="M94 58 V34 H118 M266 58 V34 H242 M94 142 V166 H118 M266 142 V166 H242" fill="none" stroke={accent} strokeWidth="2" />
          </g>
        )}

        {!['recallmap', 'bloodlink', 'careerx', 'isl', 'ztna', 'health', 'plant'].includes(visual) && (
          <g>
            <circle cx="180" cy="100" r="56" fill="none" stroke={accent} strokeWidth="1.5" />
            <rect x="140" y="60" width="80" height="80" fill="none" stroke={stroke} transform="rotate(45 180 100)" />
            <circle cx="180" cy="100" r="8" fill={accent} />
          </g>
        )}
      </svg>
      <span className={`project-visual-label ${dark ? 'dark' : ''}`} aria-hidden="true">
        {title.slice(0, 2).toUpperCase()} / ARCH
      </span>
    </div>
  )
}

/** Issuer-branded editorial certificate cover tile. */
export function CertificateArtwork({
  issuer,
  title,
  issueDate,
  fileType,
  credentialId,
  accent,
}: {
  issuer: string
  title: string
  issueDate?: string
  fileType: string
  credentialId?: string
  accent?: string
}) {
  const meta = getIssuerMeta(issuer)
  const color = accent || meta.accent
  return (
    <div className="cert-preview" style={{ '--cert-accent': color } as React.CSSProperties}>
      <div className="cert-folio">
        <div className="cert-folio-bar" style={{ background: color }} />
        <div className="cert-folio-top">
          <span className="cert-issuer-code" style={{ color }}>{meta.code}</span>
          <span className="cert-doc-badge">
            <FileCheck2 size={10} /> {fileType === 'application/pdf' ? 'PDF' : 'IMG'}
          </span>
        </div>
        <div className="cert-folio-body">
          <p className="cert-folio-issuer">{issuer}</p>
          <p className="cert-folio-title">{title}</p>
        </div>
        <div className="cert-folio-foot">
          <span>{issueDate || 'Verified record'}</span>
          <span className="cert-seal" style={{ borderColor: color }} aria-hidden="true">
            <span style={{ background: color }} />
          </span>
        </div>
      </div>
      {credentialId && <span className="pdf-flag">ID VERIFIED</span>}
    </div>
  )
}
