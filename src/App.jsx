import { Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './context/AuthContext'
import AppLayout           from './components/layout/AppLayout'
import LoginPage           from './pages/LoginPage'
import RegisterPage        from './pages/RegisterPage'
import DashboardPage       from './pages/DashboardPage'
import SubmitKYCPage       from './pages/SubmitKYCPage'
import ApplicationsPage    from './pages/ApplicationsPage'
import ApplicationDetail   from './pages/ApplicationDetailPage'

function Spinner() {
  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', backgroundColor:'var(--color-bg)' }}>
      <div style={{ width:32, height:32, border:'2px solid var(--color-border)', borderTopColor:'var(--color-accent)', borderRadius:'50%', animation:'spin 0.8s linear infinite' }} />
    </div>
  )
}

function PrivateRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <Spinner />
  return user ? children : <Navigate to="/login" replace />
}

function PublicRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <Spinner />
  return user ? <Navigate to="/dashboard" replace /> : children
}

export default function App() {
  return (
    <AuthProvider>
      <Toaster
        position="top-right"
        gutter={8}
        toastOptions={{
          duration: 3500,
          style: {
            background: 'var(--color-surface-2)',
            color: 'var(--color-text-1)',
            border: '1px solid var(--color-border)',
            borderRadius: '10px',
            fontSize: '0.875rem',
            fontFamily: 'var(--font-sans)',
          },
          success: { iconTheme: { primary: 'var(--color-accent)', secondary: '#000' } },
          error:   { iconTheme: { primary: 'var(--color-hi)',     secondary: '#fff' } },
        }}
      />
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/login"    element={<PublicRoute><LoginPage /></PublicRoute>} />
        <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />
        <Route element={<PrivateRoute><AppLayout /></PrivateRoute>}>
          <Route path="/dashboard"        element={<DashboardPage />} />
          <Route path="/submit"           element={<SubmitKYCPage />} />
          <Route path="/applications"     element={<ApplicationsPage />} />
          <Route path="/applications/:id" element={<ApplicationDetail />} />
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </AuthProvider>
  )
}