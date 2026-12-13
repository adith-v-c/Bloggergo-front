import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import API_BASE_URL from '../config/api'

const UserContext = createContext()

// eslint-disable-next-line react-refresh/only-export-components
export const useUser = () => {
  const context = useContext(UserContext)
  if (!context) {
    throw new Error('useUser must be used within a UserProvider')
  }
  return context
}

const getInitialAuthState = () => {
  const token = localStorage.getItem('authToken')
  const savedUser = localStorage.getItem('userDetails')

  if (token && savedUser) {
    try {
      return {
        isLoggedIn: true,
        userDetails: JSON.parse(savedUser)
      }
    } catch {
      localStorage.removeItem('userDetails')
      localStorage.removeItem('authToken')
    }
  }

  return {
    isLoggedIn: false,
    userDetails: null
  }
}

export const UserProvider = ({ children }) => {
  const initialState = getInitialAuthState()
  const [isLoggedIn, setIsLoggedIn] = useState(initialState.isLoggedIn)
  const [userDetails, setUserDetails] = useState(initialState.userDetails)

  const logout = useCallback(() => {
    setIsLoggedIn(false)
    setUserDetails(null)
    localStorage.removeItem('authToken')
    localStorage.removeItem('userDetails')
  }, [])

  // Verify existing token with backend on app load
  useEffect(() => {
    const token = localStorage.getItem('authToken')
    if (!token) return

    let isMounted = true
    const verifySession = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/profile`, {
          headers: { Authorization: `Bearer ${token}` }
        })
        if (!isMounted) return

        if (response.status === 401) {
          logout()
          return
        }

        if (response.ok) {
          const data = await response.json()
          if (data?.user) {
            setUserDetails(data.user)
            setIsLoggedIn(true)
            localStorage.setItem('userDetails', JSON.stringify(data.user))
          }
        }
      } catch {
        // Keep cached session if offline/network error
      }
    }

    verifySession()
    return () => {
      isMounted = false
    }
  }, [logout])

  const login = useCallback((userData) => {
    setIsLoggedIn(true)
    if (userData) {
      setUserDetails(userData)
      localStorage.setItem('userDetails', JSON.stringify(userData))
    }
  }, [])

  const updateUserDetails = useCallback((details) => {
    setUserDetails(details)
    setIsLoggedIn(true)
    localStorage.setItem('userDetails', JSON.stringify(details))
  }, [])

  const value = {
    isLoggedIn,
    userDetails,
    login,
    updateUserDetails,
    logout
  }

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  )
}
