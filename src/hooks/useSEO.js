import { useEffect } from 'react'

const DEFAULT_SITE_URL = 'https://blogging.adithvc.online'

const getSiteUrl = () => {
  const configured = import.meta.env.VITE_SITE_URL
  if (configured) {
    return configured.replace(/\/+$/, '')
  }
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin.replace(/\/+$/, '')
  }
  return DEFAULT_SITE_URL
}

const upsertMetaTag = (selector, attrName, attrValue, content) => {
  if (!content) return
  let element = document.head.querySelector(selector)
  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attrName, attrValue)
    document.head.appendChild(element)
  }
  element.setAttribute('content', content)
}

const upsertCanonicalLink = (href) => {
  if (!href) return
  let link = document.head.querySelector('link[rel="canonical"]')
  if (!link) {
    link = document.createElement('link')
    link.setAttribute('rel', 'canonical')
    document.head.appendChild(link)
  }
  link.setAttribute('href', href)
}

/**
 * Updates document title, meta tags, canonical URL, and optional JSON-LD structured data per route.
 */
export function useSEO({
  title,
  description,
  path,
  type = 'website',
  noIndex = false,
  structuredData = null
}) {
  const serializedSchema = structuredData ? JSON.stringify(structuredData) : ''

  useEffect(() => {
    const siteUrl = getSiteUrl()
    const normalizedPath = path
      ? (path.startsWith('/') ? path : `/${path}`)
      : window.location.pathname
    const canonicalUrl = `${siteUrl}${normalizedPath === '/' ? '/' : normalizedPath}`

    if (title) {
      document.title = title
    }

    const robotsValue = noIndex
      ? 'noindex, nofollow'
      : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'

    upsertMetaTag('meta[name="robots"]', 'name', 'robots', robotsValue)
    upsertMetaTag('meta[name="description"]', 'name', 'description', description)
    upsertCanonicalLink(canonicalUrl)

    upsertMetaTag('meta[property="og:type"]', 'property', 'og:type', type)
    upsertMetaTag('meta[property="og:url"]', 'property', 'og:url', canonicalUrl)
    upsertMetaTag('meta[property="og:title"]', 'property', 'og:title', title)
    upsertMetaTag('meta[property="og:description"]', 'property', 'og:description', description)

    upsertMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', title)
    upsertMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', description)

    const existingScript = document.head.querySelector('script[data-seo-dynamic="true"]')
    if (serializedSchema) {
      const script = existingScript || document.createElement('script')
      script.type = 'application/ld+json'
      script.setAttribute('data-seo-dynamic', 'true')
      script.textContent = serializedSchema
      if (!existingScript) {
        document.head.appendChild(script)
      }
    } else if (existingScript) {
      existingScript.remove()
    }

    return () => {
      const dynamicScript = document.head.querySelector('script[data-seo-dynamic="true"]')
      if (dynamicScript) {
        dynamicScript.remove()
      }
    }
  }, [title, description, path, type, noIndex, serializedSchema])
}

export default useSEO
