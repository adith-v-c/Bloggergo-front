import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUser } from '../contexts/UserContext'
import API_BASE_URL from '../config/api'
import useSEO from '../hooks/useSEO'
import './MyBlogs.css'

function MyBlogs() {
  const navigate = useNavigate()
  const { isLoggedIn, logout } = useUser()

  useSEO({
    title: 'My Blogs — BloggerGo',
    description: 'Manage your published stories on BloggerGo.',
    path: '/my-blogs',
    noIndex: true
  })
  const [blogs, setBlogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [editingBlog, setEditingBlog] = useState(null)
  const [editTitle, setEditTitle] = useState('')
  const [editContent, setEditContent] = useState('')

  const fetchBlogs = useCallback(async () => {
    const token = localStorage.getItem('authToken')
    if (!token) {
      logout()
      navigate('/login')
      return
    }

    setError('')
    try {
      const response = await fetch(`${API_BASE_URL}/api/blogs/my`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (response.status === 401) {
        logout()
        navigate('/login')
        return
      }

      if (response.ok) {
        const data = await response.json()
        setBlogs(data)
      } else {
        const data = await response.json().catch(() => ({}))
        setError(data.message || 'Failed to load blogs')
      }
    } catch (err) {
      console.error('Error fetching blogs:', err)
      setError('Network error while loading blogs. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [logout, navigate])

  useEffect(() => {
    if (!isLoggedIn) {
      navigate('/login')
      setLoading(false)
      return
    }

    fetchBlogs()
  }, [isLoggedIn, navigate, fetchBlogs])

  const handleEdit = (blog) => {
    setError('')
    setEditingBlog(blog._id)
    setEditTitle(blog.title)
    setEditContent(blog.content)
  }

  const handleSaveEdit = async () => {
    if (!editTitle.trim() || !editContent.trim()) {
      setError('Title and content cannot be empty')
      return
    }

    const token = localStorage.getItem('authToken')
    if (!token) {
      logout()
      navigate('/login')
      return
    }

    setSaving(true)
    setError('')
    try {
      const response = await fetch(`${API_BASE_URL}/api/blogs/${editingBlog}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ title: editTitle.trim(), content: editContent.trim() })
      })

      if (response.status === 401) {
        logout()
        navigate('/login')
        return
      }

      if (response.ok) {
        setEditingBlog(null)
        fetchBlogs()
      } else {
        const data = await response.json().catch(() => ({}))
        setError(data.message || 'Failed to update blog')
      }
    } catch (err) {
      console.error('Error updating blog:', err)
      setError('Network error while updating blog')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (blogId) => {
    if (!window.confirm('Are you sure you want to delete this blog?')) return

    const token = localStorage.getItem('authToken')
    if (!token) {
      logout()
      navigate('/login')
      return
    }

    setError('')
    try {
      const response = await fetch(`${API_BASE_URL}/api/blogs/${blogId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (response.status === 401) {
        logout()
        navigate('/login')
        return
      }

      if (response.ok) {
        fetchBlogs()
      } else {
        const data = await response.json().catch(() => ({}))
        setError(data.message || 'Failed to delete blog')
      }
    } catch (err) {
      console.error('Error deleting blog:', err)
      setError('Network error while deleting blog')
    }
  }

  if (loading) {
    return (
      <div className="my-blogs-page">
        <div className="my-blogs-container">
          <h1>Loading your blogs...</h1>
        </div>
      </div>
    )
  }

  return (
    <div className="my-blogs-page">
      <div className="my-blogs-container">
        <h1>My Blogs</h1>

        {error && <div className="error-message">{error}</div>}

        {blogs.length === 0 ? (
          <div className="no-blogs">
            <p>Yet to start your Journey</p>
            <button onClick={() => navigate('/create-blog')} className="start-btn">
              Start Writing
            </button>
          </div>
        ) : (
          <div className="blogs-grid">
            {blogs.map(blog => (
              <div key={blog._id} className="blog-card">
                {editingBlog === blog._id ? (
                  <div className="edit-form">
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="edit-title"
                    />
                    <textarea
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      className="edit-content"
                      rows="10"
                    />
                    <div className="edit-actions">
                      <button
                        onClick={handleSaveEdit}
                        className="save-btn"
                        disabled={saving || !editTitle.trim() || !editContent.trim()}
                      >
                        {saving ? 'Saving...' : 'Save'}
                      </button>
                      <button onClick={() => setEditingBlog(null)} className="cancel-btn" disabled={saving}>
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <h3>{blog.title}</h3>
                    <p className="blog-date">
                      Created: {new Date(blog.createdAt).toLocaleDateString()}
                      {blog.lastUpdated !== blog.createdAt && (
                        <span> | Updated: {new Date(blog.lastUpdated).toLocaleDateString()}</span>
                      )}
                    </p>
                    <p className="blog-preview">
                      {blog.content.length > 150 ? `${blog.content.substring(0, 150)}...` : blog.content}
                    </p>
                    <div className="blog-actions">
                      <button onClick={() => navigate(`/read-blog/${blog._id}`)} className="read-btn">Read</button>
                      <button onClick={() => handleEdit(blog)} className="edit-btn">Edit</button>
                      <button onClick={() => handleDelete(blog._id)} className="delete-btn">Delete</button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default MyBlogs
