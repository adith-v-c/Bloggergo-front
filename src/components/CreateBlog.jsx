import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useUser } from '../contexts/UserContext'
import API_BASE_URL from '../config/api'
import useSEO from '../hooks/useSEO'
import './CreateBlog.css'

function CreateBlog() {
  const [searchParams] = useSearchParams()
  const initialPrompt = searchParams.get('prompt') || ''
  const [title, setTitle] = useState(initialPrompt)
  const [content, setContent] = useState('')
  const navigate = useNavigate()
  const { isLoggedIn, logout } = useUser()

  useSEO({
    title: 'Write a Story — BloggerGo',
    description: 'Create and publish a new blog post on BloggerGo.',
    path: '/create-blog',
    noIndex: true
  })

  useEffect(() => {
    if (!isLoggedIn) {
      navigate('/login')
    }
  }, [isLoggedIn, navigate])

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleCreate = async () => {
    setLoading(true)
    setError('')
    
    const token = localStorage.getItem('authToken')
    if (!token) {
      navigate('/login')
      return
    }
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/blogs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ title: title.trim(), content: content.trim() })
      })

      if (response.status === 401) {
        logout()
        navigate('/login')
        return
      }

      if (response.ok) {
        navigate('/my-blogs')
      } else {
        const data = await response.json()
        setError(data.message || 'Failed to create blog')
      }
    } catch {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }


  return (
    <div className="create-blog-page">
      <div className="create-blog-container">
        <h1>Create New Blog</h1>
        
        {error && <div className="error-message">{error}</div>}
        
        <div className="form-group">
          <label htmlFor="title"><b>TITLE OF THE BLOG</b></label>
          <input
            type="text"
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter blog title..."
          />
        </div>

        <div className="form-group">
          <label htmlFor="content">BLOG CONTENT</label>
          <textarea
            id="content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write your blog content here..."
            rows={10}
          />
        </div>
        
        <button onClick={handleCreate} className="create-btn" disabled={loading || !title.trim() || !content.trim()}>
          {loading ? 'Publishing...' : 'Create Blog'}
        </button>
      </div>
    </div>
  )
}

export default CreateBlog