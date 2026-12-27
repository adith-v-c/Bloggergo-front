import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useUser } from '../contexts/UserContext'
import API_BASE_URL from '../config/api'
import useSEO from '../hooks/useSEO'
import './Home.css'

const QUOTES = [
  'The art of writing is the art of discovering what you believe.',
  'Start writing, no matter what. The water does not flow until the faucet is turned on.',
  'Every great blog post starts with a single honest sentence.',
  'Your voice matters. Someone out there needs to hear your story today.',
  'Blogging is a conversation, not a lecture. Share what you know and learn as you go.'
]

const WRITING_PROMPTS = [
  'One lesson that completely changed how I work or think this year',
  'A mistake I made — and what it taught me',
  'A tool, habit, or book I wish I had discovered sooner',
  'Behind the scenes of a project I am proud of',
  'Advice I would give to someone just starting out in my field'
]

const estimateReadTime = (text = '') => {
  const words = text.trim().split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.ceil(words / 200))
}

function Home() {
  const { userDetails } = useUser()
  const [stats, setStats] = useState({ userBlogs: 0, totalBlogs: 0 })
  const [recentBlogs, setRecentBlogs] = useState([])
  const [authors, setAuthors] = useState([])
  const [feedLoading, setFeedLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [quoteIndex, setQuoteIndex] = useState(() => Math.floor(Math.random() * QUOTES.length))
  const [promptIndex, setPromptIndex] = useState(() => Math.floor(Math.random() * WRITING_PROMPTS.length))
  const navigate = useNavigate()

  useSEO({
    title: 'BloggerGo (Blogger Go) — Free Blogging Platform to Write & Share Stories',
    description: 'BloggerGo (Blogger Go) is a free, open blogging platform to write blogs, publish stories, and discover fresh perspectives. Start blogging online in seconds.',
    path: '/'
  })

  useEffect(() => {
    let isMounted = true

    const loadHomeData = async () => {
      const token = localStorage.getItem('authToken')
      const statsHeaders = token ? { Authorization: `Bearer ${token}` } : {}

      const [statsRes, blogsRes, authorsRes] = await Promise.allSettled([
        fetch(`${API_BASE_URL}/api/stats`, { headers: statsHeaders }),
        fetch(`${API_BASE_URL}/api/blogs?limit=4`),
        fetch(`${API_BASE_URL}/api/blogs/authors`)
      ])

      if (!isMounted) return

      if (statsRes.status === 'fulfilled' && statsRes.value.ok) {
        const data = await statsRes.value.json()
        setStats(data)
      }
      if (blogsRes.status === 'fulfilled' && blogsRes.value.ok) {
        const data = await blogsRes.value.json()
        setRecentBlogs(Array.isArray(data.blogs) ? data.blogs : [])
      }
      if (authorsRes.status === 'fulfilled' && authorsRes.value.ok) {
        const data = await authorsRes.value.json()
        setAuthors(Array.isArray(data) ? data : [])
      }

      setFeedLoading(false)
    }

    loadHomeData()
    return () => {
      isMounted = false
    }
  }, [userDetails])

  const handleNewBlog = () => {
    navigate('/create-blog')
  }

  const handleUsePrompt = () => {
    const prompt = WRITING_PROMPTS[promptIndex]
    if (userDetails) {
      navigate(`/create-blog?prompt=${encodeURIComponent(prompt)}`)
    } else {
      navigate('/login')
    }
  }

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    if (searchTerm.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchTerm.trim())}`)
    } else {
      navigate('/search')
    }
  }

  return (
    <div className="home-container">
      <section className="hero-section" aria-label="Introduction">
        <div className="hero-content">
          <div className="hero-left">
            <div className="hero-user-details">
              {userDetails ? (
                <>
                  <h3>👋 Hello, {userDetails.username}!</h3>
                  <p><strong>Email:</strong> {userDetails.email}</p>
                  <p><strong>Phone:</strong> {userDetails.mobile || 'Not provided'}</p>
                  <p><strong>My Blogs:</strong> {stats.userBlogs}</p>
                  <div className="login-buttons">
                    <button onClick={() => navigate('/my-blogs')} className="hero-profile-btn">
                      My Blogs
                    </button>
                    <button onClick={handleNewBlog} className="hero-profile-btn secondary">
                      Write New
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <h3>✨ Write &amp; Share Free</h3>
                  <p>Join our community of writers or try the free demo account to publish your first story in seconds.</p>
                  <div className="login-buttons">
                    <button onClick={() => navigate('/login')} className="hero-profile-btn">
                      Login / Demo
                    </button>
                    <button onClick={() => navigate('/userinfo')} className="hero-profile-btn secondary">
                      Join Free
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
          <div className="hero-center">
            <p className="hero-eyebrow">BloggerGo (Blogger Go) — Open blogging for ideas worth sharing</p>
            <h1 className="hero-title">The world is better with your words in it.</h1>
            <p className="hero-subtitle">Read a fresh perspective. Find your next idea. Make a little space for your own story.</p>
            <div className="hero-actions">
              <button type="button" onClick={() => navigate('/search')} className="hero-primary-btn">
                Explore stories <span aria-hidden="true">→</span>
              </button>
              <button type="button" onClick={handleNewBlog} className="hero-secondary-btn">
                Start writing
              </button>
            </div>
            <div className="hero-quote">
              <p>&ldquo;{QUOTES[quoteIndex]}&rdquo;</p>
              <button
                type="button"
                className="quote-refresh-btn"
                onClick={() => setQuoteIndex((prev) => (prev + 1) % QUOTES.length)}
              >
                ↻ Another Quote
              </button>
            </div>
          </div>
        </div>
      </section>

      <main className="main-content">
        <div className="sidebar">
          <div className="blog-stats">
            <p className="section-kicker">The community</p>
            <h4>Stories in motion</h4>
            <div className="stat-item">
              <span className="stat-label">Published Stories</span>
              <span className="stat-number">{stats.totalBlogs}</span>
            </div>
            {userDetails && (
              <div className="stat-item">
                <span className="stat-label">Your Stories</span>
                <span className="stat-number">{stats.userBlogs}</span>
              </div>
            )}
          </div>

          <div className="authors-list">
            <p className="section-kicker">Meet the voices</p>
            <h4>Active writers</h4>
            {authors.length === 0 ? (
              <p className="no-authors">Be the first writer to publish a story!</p>
            ) : (
              <div className="authors-grid">
                {authors.map((author) => (
                  <button
                    key={author.username}
                    type="button"
                    className="author-item author-item-btn"
                    onClick={() => navigate(`/search?q=${encodeURIComponent(author.username)}`)}
                  >
                    <div className="author-info">
                      <span className="author-name">@{author.username}</span>
                      <span className="blog-count">
                        {author.blogCount} {author.blogCount === 1 ? 'post' : 'posts'}
                      </span>
                    </div>
                    <div className="author-stats">
                      <span className="latest-post">
                        Last active {new Date(author.latestBlogDate).toLocaleDateString()}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="content-area">
          <div className="action-section">
            <p className="section-kicker">Your next chapter</p>
            <h2>Ready to inspire someone today?</h2>
            <p>Every reader starts with a writer who decided to hit publish. Share your ideas, lessons, and stories with the world.</p>

            <div className="prompt-card">
              <span className="prompt-badge">💡 Writing Prompt</span>
              <p className="prompt-text">&ldquo;{WRITING_PROMPTS[promptIndex]}&rdquo;</p>
              <div className="prompt-actions">
                <button type="button" onClick={handleUsePrompt} className="new-blog-btn">
                  📝 Write About This
                </button>
                <button
                  type="button"
                  onClick={() => setPromptIndex((prev) => (prev + 1) % WRITING_PROMPTS.length)}
                  className="prompt-shuffle-btn"
                >
                  🎲 New Prompt
                </button>
              </div>
            </div>
          </div>

          <div className="search-section">
            <p className="section-kicker">Find your next read</p>
            <h3>Explore ideas from every angle.</h3>
            <p className="search-subtitle">Search by blog title, keyword, or author username</p>
            <form onSubmit={handleSearchSubmit}>
              <input
                type="text"
                placeholder="Search blogs by title, content, or author..."
                className="search-bar"
                aria-label="Search stories by title, content, or author"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <button type="submit" className="search-btn">Search</button>
            </form>
            <div className="browse-all-row">
              <button type="button" onClick={() => navigate('/search')} className="browse-all-link">
                Browse all published stories →
              </button>
            </div>
          </div>

          <div className="latest-stories-section">
            <div className="section-header-row">
              <div>
                <p className="section-kicker">Fresh from the community</p>
                <h3>Latest stories</h3>
              </div>
              <button type="button" onClick={() => navigate('/search')} className="browse-all-link">
                View all →
              </button>
            </div>

            {feedLoading ? (
              <p className="feed-status">Loading latest stories...</p>
            ) : recentBlogs.length === 0 ? (
              <div className="empty-feed-card">
                <p>No stories published yet — yours could be the very first!</p>
                <button type="button" onClick={handleNewBlog} className="new-blog-btn">
                  Publish First Story
                </button>
              </div>
            ) : (
              <div className="home-stories-grid">
                {recentBlogs.map((blog) => (
                  <article
                    key={blog._id}
                    className="home-story-card"
                    onClick={() => navigate(`/read-blog/${blog._id}`)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        navigate(`/read-blog/${blog._id}`)
                      }
                    }}
                    role="button"
                    tabIndex={0}
                  >
                    <div className="home-story-meta">
                      <span className="home-story-author">by {blog.author?.username || 'Community Writer'}</span>
                      <span className="home-story-readtime">{estimateReadTime(blog.content)} min read</span>
                    </div>
                    <h4>{blog.title}</h4>
                    <p className="home-story-preview">
                      {blog.content.length > 130 ? `${blog.content.substring(0, 130)}...` : blog.content}
                    </p>
                    <div className="home-story-footer">
                      <span>{new Date(blog.createdAt).toLocaleDateString()}</span>
                      <Link
                        to={`/read-blog/${blog._id}`}
                        className="read-more-tag"
                        onClick={(e) => e.stopPropagation()}
                      >
                        Read story →
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          <div className="features-section">
            <p className="section-kicker">Make something that matters</p>
            <h3>A good place to begin.</h3>
            <div className="features-grid">
              <div className="feature-card">
                <div className="feature-icon">✨</div>
                <h4>Distraction-Free</h4>
                <p>Clean, simple editor so you can focus purely on your words.</p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">🌍</div>
                <h4>Open &amp; Free</h4>
                <p>Zero paywalls — anyone can read, discover, and publish freely.</p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">🔍</div>
                <h4>Instant Discovery</h4>
                <p>Readers can find your stories by title, topic, or author name.</p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">💡</div>
                <h4>Daily Momentum</h4>
                <p>Writing prompts and community voices keep your creativity flowing.</p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="footer-section">
        <div className="footer-content">
          <p className="section-kicker">A note for the road</p>
          <h3>Your perspective belongs here.</h3>
          <p className="footer-text">
            &ldquo;Every story you tell, every experience you share, has the power to inspire, educate, and connect. Your unique voice adds to the beautiful tapestry of human experience. Start writing today!&rdquo;
          </p>
        </div>
      </footer>
    </div>
  )
}

export default Home
