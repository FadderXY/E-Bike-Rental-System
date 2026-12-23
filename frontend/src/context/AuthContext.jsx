import { useState } from 'react'
import { AuthContext } from './authContext'
import api from '../api/client'


export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const token = localStorage.getItem('token')
    const savedUser = localStorage.getItem('user')

    if (!token || !savedUser) return null

    try {
      return JSON.parse(savedUser)
    } catch {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      return null
    }
  })

  const login = async (email, password) => {
    const response = await api.post('/auth/login', {
      email,
      password,
    })

    const { token, user: loggedInUser } = response.data.data

    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(loggedInUser))
    setUser(loggedInUser)

    return loggedInUser
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}