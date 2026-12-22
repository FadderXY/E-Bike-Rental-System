
import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

import Navbar from './components/Navbar'
import InstallPrompt from './components/InstallPrompt'
import NetworkStatus from './components/NetworkStatus'
import ProtectedRoute from './components/ProtectedRoute'

import './App.css'

// Public pages
const Login = lazy(() => import('./pages/Login'))
const Register = lazy(() => import('./pages/Register'))

// Rider pages
const Stations = lazy(() => import('./pages/Stations'))
const Bikes = lazy(() => import('./pages/Bikes'))
const Unlock = lazy(() => import('./pages/Unlock'))
const Ride = lazy(() => import('./pages/Ride'))
const History = lazy(() => import('./pages/History'))
const Profile = lazy(() => import('./pages/Profile'))
const Report = lazy(() => import('./pages/Report'))

// Admin pages
const AdminStations = lazy(() => import('./pages/admin/AdminStations'))
const AdminBikes = lazy(() => import('./pages/admin/AdminBikes'))
const AdminReports = lazy(() => import('./pages/admin/AdminReports'))
const AdminStats = lazy(() => import('./pages/admin/AdminStats'))

function App() {
  return (
    <BrowserRouter>
      <NetworkStatus />
      <InstallPrompt />
      <Navbar />

      <Suspense
        fallback={
          <main>
            <p>Loading page...</p>
          </main>
        }
      >
        <Routes>
          {/* Public pages */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Rider-only pages */}
          <Route element={<ProtectedRoute allowedRoles={['rider']} />}>
            <Route path="/stations" element={<Stations />} />
            <Route path="/bikes" element={<Bikes />} />
            <Route path="/unlock/:bikeId" element={<Unlock />} />
            <Route path="/ride" element={<Ride />} />
            <Route path="/history" element={<History />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/report" element={<Report />} />
          </Route>

          {/* Admin-only pages */}
          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route path="/admin/stations" element={<AdminStations />} />
            <Route path="/admin/bikes" element={<AdminBikes />} />
            <Route path="/admin/reports" element={<AdminReports />} />
            <Route path="/admin/stats" element={<AdminStats />} />
          </Route>

          {/* Default routes */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}

export default App
