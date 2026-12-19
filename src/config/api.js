// API Configuration
const rawBaseUrl = import.meta.env.VITE_API_BASE_URL || 'https://bloggergo-back-1.onrender.com'
const API_BASE_URL = rawBaseUrl.replace(/\/+$/, '')

export default API_BASE_URL
