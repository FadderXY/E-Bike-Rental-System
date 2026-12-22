
import { useEffect, useState } from 'react'
import api from '../../api/client'

function AdminReports() {
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const response = await api.get('/reports')
        setReports(response.data.data || [])
      } catch (err) {
        setError(
          err.response?.data?.message || 'Unable to load reports.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchReports()
  }, [])

  return (
    <main className="admin-reports-page">
      <header className="stations-header">
        <h1>Manage Reports</h1>
        <p>View reports submitted by riders.</p>
      </header>

      <section className="admin-reports-container">
        <h2>Submitted Reports ({reports.length})</h2>

        {loading && <p>Loading reports...</p>}
        {error && <p className="auth-error">{error}</p>}

        {!loading && !error && reports.length === 0 && (
          <p>No reports have been submitted.</p>
        )}

        {!loading && reports.length > 0 && (
          <div className="admin-reports-list">
            {reports.map((report) => (
              <article
                className="admin-report-card"
                key={report.report_id}
              >
                <div className="admin-report-heading">
                  <h3>Report #{report.report_id}</h3>
                  <span className="admin-report-status">
                    {report.status}
                  </span>
                </div>

                <p><strong>Rental ID:</strong> {report.rental_id}</p>
                <p><strong>Bike:</strong> {report.bike_code}</p>
                <p><strong>Category:</strong> {report.category}</p>
                <p><strong>Description:</strong> {report.description}</p>
                <p>
                  <strong>Submitted:</strong>{' '}
                  {new Date(report.submitted_at).toLocaleString()}
                </p>
                <p>
                  <strong>Handled by:</strong>{' '}
                  {report.handled_by_name || 'Not assigned'}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}

export default AdminReports
