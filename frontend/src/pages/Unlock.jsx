import { useCallback, useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Html5QrcodeScanner } from 'html5-qrcode'
import api from '../api/client'

function Unlock() {
  const { bikeId } = useParams()
  const navigate = useNavigate()

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [manualQr, setManualQr] = useState('')

  const submitQr = useCallback(async (qrPayload, scanner = null) => {
    if (loading || success) return

    setError('')
    setLoading(true)

    try {
      if (scanner) {
        await scanner.clear()
      }

      const response = await api.post(
        `/bikes/${bikeId}/unlock`,
        { qrPayload }
      )

      const rental = response.data.data.rental

      setSuccess(true)

      setTimeout(() => {
        navigate('/ride', {
          state: {
            rentalId: rental.rental_id,
            bikeId: rental.bike_id,
            startTime: rental.start_time,
          },
        })
      }, 1500)
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to unlock bike.'
      )
    } finally {
      setLoading(false)
    }
  }, [bikeId, loading, success, navigate])

  useEffect(() => {
    const scanner = new Html5QrcodeScanner(
      'qr-reader',
      {
        fps: 10,
        qrbox: { width: 250, height: 250 },
      },
      false
    )

    scanner.render(
      async (decodedText) => {
        await submitQr(decodedText, scanner)
      },
      () => {}
    )

    return () => {
      scanner.clear().catch(() => {})
    }
  }, [submitQr])

  return (
    <main className="unlock-page">
      <section className="unlock-card">
        <h1>Unlock Bike</h1>
        <p>Scan the QR code attached to your bike or enter it manually.</p>

        <div id="qr-reader"></div>

        <div>
          <h3>Enter QR code manually</h3>
          <input
            type="text"
            value={manualQr}
            onChange={(e) => setManualQr(e.target.value)}
            placeholder="Enter QR code"
            disabled={loading || success}
          />
          <button
            type="button"
            onClick={() => submitQr(manualQr.trim())}
            disabled={!manualQr.trim() || loading || success}
          >
            Unlock Bike
          </button>
        </div>

        {loading && <p>Unlocking bike...</p>}

        {success && (
          <p className="unlock-success">
            Bike unlocked successfully!
          </p>
        )}

        {error && <p className="auth-error">{error}</p>}
      </section>
    </main>
  )
}

export default Unlock