
import { useEffect, useState } from 'react'
import api from '../../api/client'

function AdminStats() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get('/admin/stats')
        setStats(response.data.data)
      } catch (err) {
        setError(
          err.response?.data?.message || 'Unable to load statistics.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
  }, [])

  const statGroups = stats
    ? [
        {
          title: 'Bike Fleet',
          items: [
            ['Total Bikes', stats.total_bikes],
            ['Available Bikes', stats.available_bikes],
            ['Bikes In Use', stats.bikes_in_use],
            ['Bikes Charging', stats.bikes_charging],
            ['Unavailable Bikes', stats.unavailable_bikes],
          ],
        },
        {
          title: 'Stations & Rentals',
          items: [
            ['Total Stations', stats.total_stations],
            ['Active Rentals', stats.active_rentals],
            ['Total Rentals', stats.total_rentals],
          ],
        },
        {
          title: 'Reports',
          items: [
            ['Total Reports', stats.total_reports],
            ['Submitted Reports', stats.submitted_reports],
            ['Reports In Review', stats.reports_in_review],
            ['Resolved Reports', stats.resolved_reports],
          ],
        },
      ]
    : []

  return (
    <main className="admin-stats-page">
      <header className="stations-header">
        <h1>Admin Dashboard</h1>
        <p>Overview of the Smart Bike Rental System.</p>
      </header>

      {loading && <p>Loading statistics...</p>}
      {error && <p className="auth-error">{error}</p>}

      {stats && (
        <div className="admin-stats-groups">
          {statGroups.map((group) => (
            <section className="admin-stats-section" key={group.title}>
              <h2>{group.title}</h2>

              <div className="admin-stats-grid">
                {group.items.map(([label, value]) => (
                  <article className="admin-stat-card" key={label}>
                    <p>{label}</p>
                    <h3>{value ?? 0}</h3>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </main>
  )
}

export default AdminStats
