import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import API_BASE_URL from '../config/api'
import './ReadBlog.css'

function ReadBlog() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [blog, setBlog] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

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
