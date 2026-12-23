import { useEffect, useState } from 'react'
import api from '../api/client'

function Profile() {
  const [profile, setProfile] = useState(null)
  const [stats, setStats] = useState(null)
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const [profileResponse, statsResponse] = await Promise.all([
          api.get('/users/me'),
          api.get('/users/me/stats'),
        ])

        const data = profileResponse.data.data
        setProfile(data)
        setFullName(data.full_name || '')
        setPhone(data.phone || '')
        setStats(statsResponse.data.data)
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load profile.')
      } finally {
        setLoading(false)
      }
    }

    fetchProfile()
  }, [])

  const handleSave = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    setMessage('')

    try {
      const response = await api.patch('/users/me', {
        fullName,
        phone,
      })

      setProfile(response.data.data)
      setMessage('Profile updated successfully.')
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update profile.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <main className="profile-page">Loading profile...</main>

  return (
    <main className="profile-page">
      <h1>My Profile</h1>

      {error && <p className="auth-error">{error}</p>}
      {message && <p className="profile-success">{message}</p>}

      {profile && (
        <section className="profile-card">
          <form onSubmit={handleSave}>
            <label>Full Name</label>
            <input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />

            <label>Email</label>
            <input value={profile.email || ''} disabled />

            <label>Phone</label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />

            <label>Date of Birth</label>
            <input
              value={profile.date_of_birth
                ? new Date(profile.date_of_birth).toLocaleDateString()
                : 'Not provided'}
              disabled
            />

            <button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </section>
      )}

      {stats && (
        <section className="profile-stats">
          <h2>Your Riding Statistics</h2>

          <div className="stats-grid">
            <article>
              <strong>{stats.total_distance_km ?? 0}</strong>
              <span>Total Distance (km)</span>
            </article>

            <article>
              <strong>{stats.total_co2_saved_g ?? 0}</strong>
              <span>CO₂ Saved (g)</span>
            </article>

            <article>
              <strong>{stats.total_calories_burned ?? 0}</strong>
              <span>Calories Burned</span>
            </article>
          </div>
        </section>
      )}
    </main>
  )
}

export default Profile