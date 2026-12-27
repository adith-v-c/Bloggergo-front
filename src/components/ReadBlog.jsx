import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import API_BASE_URL from '../config/api'
import useSEO from '../hooks/useSEO'
import './ReadBlog.css'

const buildExcerpt = (text = '', maxLength = 155) => {
  const cleaned = text.replace(/\s+/g, ' ').trim()
  if (cleaned.length <= maxLength) return cleaned
  return `${cleaned.slice(0, maxLength - 3).trim()}...`
}

function ReadBlog() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [blog, setBlog] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const siteUrl = (import.meta.env.VITE_SITE_URL || 'https://blogging.adithvc.online').replace(/\/+$/, '')
  const blogDescription = blog
    ? buildExcerpt(blog.content)
    : 'Read stories and blog posts published on BloggerGo (Blogger Go).'

  useSEO({
    title: blog ? `${blog.title} — BloggerGo` : 'Read Story — BloggerGo',
    description: blogDescription,
    path: `/read-blog/${id}`,
    type: blog ? 'article' : 'website',
    noIndex: Boolean(error),
    structuredData: blog
      ? {
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: blog.title,
          description: blogDescription,
          datePublished: blog.createdAt,
          dateModified: blog.lastUpdated || blog.createdAt,
          author: {
            '@type': 'Person',
            name: blog.author?.username || 'Community Writer'
          },
          publisher: {
            '@type': 'Organization',
            name: 'BloggerGo',
            alternateName: ['Blogger Go', 'bloggergo'],
            url: siteUrl
          },
          mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': `${siteUrl}/read-blog/${blog._id}`
          }
        }
      : null
  })

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/blogs/${id}`)
        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || 'Unable to load this blog')
        }

        setBlog(data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchBlog()
  }, [id])

  if (loading) {
    return (
      <main className="read-blog-page">
        <section className="read-blog-container">
          <p className="read-status">Loading blog...</p>
        </section>
      </main>
    )
  }

  if (error) {
    return (
      <main className="read-blog-page">
        <section className="read-blog-container">
          <p className="read-status">{error}</p>
          <button onClick={() => navigate(-1)} className="back-btn">Go Back</button>
        </section>
      </main>
    )
  }

  return (
    <main className="read-blog-page">
      <article className="read-blog-container">
        <button onClick={() => navigate(-1)} className="back-btn">Back</button>
        <header className="read-blog-header">
          <h1>{blog.title}</h1>
          <div className="read-blog-meta">
            <span>by {blog.author?.username || 'Unknown author'}</span>
            <span>{new Date(blog.createdAt).toLocaleDateString()}</span>
            {blog.lastUpdated && blog.lastUpdated !== blog.createdAt && (
              <span>Updated {new Date(blog.lastUpdated).toLocaleDateString()}</span>
            )}
          </div>
        </header>
        <div className="read-blog-content">
          {blog.content.split('\n').map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>
      </article>
    </main>
  )
}

export default ReadBlog
