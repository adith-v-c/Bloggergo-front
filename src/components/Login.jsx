import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUser } from '../contexts/UserContext'
import API_BASE_URL from '../config/api'
import useSEO from '../hooks/useSEO'
import './Login.css'
import bgImage from '../assets/img.webp'

const DEMO_CREDENTIALS = {
  email: 'admin@bloggergo.com',
  password: 'O7BmmdKAVmm5J2Xl'
}

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const { login } = useUser()

  useSEO({
    title: 'Sign In — BloggerGo',
    description: 'Sign in to your BloggerGo account to write and manage your blog posts.',
    path: '/login',
    noIndex: true
  })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password })
      })
      
      const data = await response.json()
      
      if (response.ok) {
        localStorage.setItem('authToken', data.token)
        login(data.user)
        navigate('/')
      } else {
        setError(data.message || 'Login failed')
      }
    } catch (err) {
      console.error('Login error:', err)
      if (err.name === 'TypeError' && err.message.includes('fetch')) {
        setError('Cannot connect to server. Please check your connection and try again.')
      } else {
        setError('Network error. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleUseDemo = () => {
    setEmail(DEMO_CREDENTIALS.email)
    setPassword(DEMO_CREDENTIALS.password)
    setError('')
  }

  return (
    <div className="login-container" style={{ backgroundImage: `url(${bgImage})` }}>
      <div className="login-box">
        <h1 className="login-title">Welcome to BloggerGo!</h1>
        <p className="login-subtitle">Sign in to your blogging account</p>
        
        {error && <div className="error-message">{error}</div>}
        
        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          
          <button type="submit" className="login-button" disabled={loading}>
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>
        
        <div className="demo-credentials">
          <p className="demo-title">Try BloggerGo! for Free (Demo Account)</p>
          <p className="demo-info"><strong>Email:</strong> {DEMO_CREDENTIALS.email}</p>
          <p className="demo-info"><strong>Password:</strong> {DEMO_CREDENTIALS.password}</p>
          <button type="button" onClick={handleUseDemo} className="demo-fill-btn">
            Use Demo Credentials
          </button>
          <p className="demo-note">
            Note: The backend runs on Render&apos;s free tier and may take up to 30–60 seconds to wake up on the first request.
          </p>
        </div>

        <div className="register-link">
          <p>Don't have an account? <button onClick={() => navigate('/userinfo')} className="link-btn">Register here</button></p>
        </div>
      </div>
    </div>
  )
}

export default Login