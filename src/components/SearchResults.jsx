import { useState, useEffect } from 'react'
import { Link, useSearchParams, useNavigate } from 'react-router-dom'
import API_BASE_URL from '../config/api'
import useSEO from '../hooks/useSEO'
import './SearchResults.css'

const estimateReadTime = (text = '') => {
  const words = text.trim().split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.ceil(words / 200))
}

function SearchResults() {
  const [searchParams, setSearchParams] = useSearchParams()
  const query = searchParams.get('q') || ''
  const [inputValue, setInputValue] = useState(query)
  const [blogs, setBlogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const trimmedQuery = query.trim()

  useSEO({
    title: trimmedQuery
      ? `Search "${trimmedQuery}" — BloggerGo`
      : 'Explore All Blogging Stories — BloggerGo (Blogger Go)',
    description: trimmedQuery
      ? `Browse blog posts matching "${trimmedQuery}" on BloggerGo (Blogger Go).`
      : 'Explore all published stories, articles, and writers on BloggerGo (Blogger Go).',
    path: trimmedQuery ? `/search?q=${encodeURIComponent(trimmedQuery)}` : '/search'
  })

  useEffect(() => {
    setInputValue(query)
  }, [query])

  useEffect(() => {
    let isMounted = true
    setLoading(true)
    setError('')

    const fetchBlogs = async () => {
      try {
        const trimmed = query.trim()
        const url = trimmed
          ? `${API_BASE_URL}/api/blogs/search?query=${encodeURIComponent(trimmed)}`
          : `${API_BASE_URL}/api/blogs?limit=20`

        const response = await fetch(url)
        if (!isMounted) return

        if (response.ok) {
          const data = await response.json()
          const list = Array.isArray(data) ? data : (Array.isArray(data.blogs) ? data.blogs : [])
          setBlogs(list)
        } else {
          const data = await response.json().catch(() => ({}))
          setError(data.message || 'Failed to load blogs')
        }
      } catch (err) {
        console.error('Search error:', err)
        if (isMounted) {
          setError('Network error while searching. Please try again.')
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    fetchBlogs()
    return () => {
      isMounted = false
    }
  }, [query])

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    const trimmed = inputValue.trim()
    if (trimmed) {
      setSearchParams({ q: trimmed })
    } else {
      setSearchParams({})
    }
  }

  const handleReadBlog = (blog) => {
    navigate(`/read-blog/${blog._id}`)
  }

  const handleCardKeyDown = (event, blog) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      handleReadBlog(blog)
    }
  }

  return (
    <div className="search-results-container">
      <div className="search-header-box">
        <h1>{query.trim() ? `Results for "${query.trim()}"` : 'Explore All Stories'}</h1>
        <p className="search-header-subtitle">
          Search across blog titles, content, and author usernames
        </p>

        <form onSubmit={handleSearchSubmit} className="inline-search-form">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Search by title, keyword, or author..."
            className="inline-search-input"
          />
          <button type="submit" className="inline-search-btn">Search</button>
          {query.trim() && (
            <button
              type="button"
              onClick={() => {
                setInputValue('')
                setSearchParams({})
              }}
              className="clear-search-btn"
            >
              Show All
            </button>
          )}
        </form>

        {!loading && !error && (
          <p className="results-count">
            {blogs.length} {blogs.length === 1 ? 'story' : 'stories'} found
          </p>
        )}
      </div>

      {loading ? (
        <div className="no-results">
          <p>Loading stories...</p>
        </div>
      ) : error ? (
        <div className="no-results">
          <p>{error}</p>
        </div>
      ) : blogs.length === 0 ? (
        <div className="no-results">
          <p>No stories found{query.trim() ? ` for "${query.trim()}"` : ''}.</p>
          <button type="button" onClick={() => navigate('/create-blog')} className="read-btn">
            Write a Story on This Topic
          </button>
        </div>
      ) : (
        <div className="blogs-grid">
          {blogs.map(blog => (
            <article
              key={blog._id}
              className="blog-card clickable-blog-card"
              onClick={() => handleReadBlog(blog)}
              onKeyDown={(event) => handleCardKeyDown(event, blog)}
              role="button"
              tabIndex="0"
              aria-label={`Read ${blog.title}`}
            >
              <div className="blog-header">
                <h3>{blog.title}</h3>
                <div className="blog-meta-row">
                  <span className="author-name">by {blog.author?.username || 'Unknown'}</span>
                  <span className="read-time-badge">{estimateReadTime(blog.content)} min read</span>
                </div>
              </div>
              <p className="blog-preview">
                {blog.content.length > 150 ? `${blog.content.substring(0, 150)}...` : blog.content}
              </p>
              <div className="blog-footer">
                <span className="blog-date">
                  {new Date(blog.createdAt).toLocaleDateString()}
                </span>
                <Link
                  to={`/read-blog/${blog._id}`}
                  onClick={(event) => event.stopPropagation()}
                  className="read-btn"
                >
                  Read Story
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}

export default SearchResults
