import { useState, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import API_BASE_URL from '../config/api'
import './SearchResults.css'

function SearchResults() {
  const [searchParams] = useSearchParams()
  const [blogs, setBlogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const query = searchParams.get('q')

  useEffect(() => {
    if (!query || !query.trim()) {
      setBlogs([])
      setLoading(false)
      return
    }

    let isMounted = true
    setLoading(true)
    setError('')

    const searchBlogs = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/blogs/search?query=${encodeURIComponent(query)}`)
        if (!isMounted) return

        if (response.ok) {
          const data = await response.json()
          setBlogs(data)
        } else {
          const data = await response.json().catch(() => ({}))
          setError(data.message || 'Failed to search blogs')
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

    searchBlogs()
    return () => {
      isMounted = false
    }
  }, [query])

  const handleReadBlog = (blog) => {
    navigate(`/read-blog/${blog._id}`)
  }

  const handleCardKeyDown = (event, blog) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      handleReadBlog(blog)
    }
  }

  if (loading) {
    return (
      <div className="search-results-container">
        <h1>Searching...</h1>
      </div>
    )
  }

  return (
    <div className="search-results-container">
      <h1>Search Results for "{query || ''}"</h1>

      {error ? (
        <div className="no-results">
          <p>{error}</p>
        </div>
      ) : blogs.length === 0 ? (
        <div className="no-results">
          <p>No blogs found for "{query || ''}"</p>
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
                <span className="author-name">by {blog.author?.username || 'Unknown'}</span>
              </div>
              <p className="blog-preview">
                {blog.content.length > 150 ? `${blog.content.substring(0, 150)}...` : blog.content}
              </p>
              <div className="blog-footer">
                <span className="blog-date">
                  {new Date(blog.createdAt).toLocaleDateString()}
                </span>
                <button
                  onClick={(event) => {
                    event.stopPropagation()
                    handleReadBlog(blog)
                  }}
                  className="read-btn"
                >
                  Read
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}

export default SearchResults
