type Props = {
  kicker: string
  title: string
  subtitle?: string
}

export default function SectionHeader({ kicker, title, subtitle }: Props) {
  return (
    <div className="section-header">
      <span className="kicker">{kicker}</span>
      <h2>{title}</h2>
      {subtitle ? <p>{subtitle}</p> : null}
    </div>
  )
}
