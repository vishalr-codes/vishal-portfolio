import { useEffect } from 'react'

const SITE_NAME = 'Vishal R. — Beyond the Interface'

export function useSeo(title: string, description: string, path?: string) {
  useEffect(() => {
    const fullTitle = title === SITE_NAME ? title : `${title} | Vishal R.`
    document.title = fullTitle

    const setMeta = (selector: string, content: string, attr: 'name' | 'property' = 'name') => {
      let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${selector}"]`)
      if (!el) {
        el = document.createElement('meta')
        el.setAttribute(attr, selector)
        document.head.appendChild(el)
      }
      el.setAttribute('content', content)
    }

    setMeta('description', description)
    setMeta('og:title', fullTitle, 'property')
    setMeta('og:description', description, 'property')
    setMeta('twitter:title', fullTitle, 'name')
    setMeta('twitter:description', description, 'name')

    if (path) {
      const url = `${window.location.origin}${path}`
      let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
      if (!canonical) {
        canonical = document.createElement('link')
        canonical.rel = 'canonical'
        document.head.appendChild(canonical)
      }
      canonical.href = url
      setMeta('og:url', url, 'property')
    }
  }, [title, description, path])
}
