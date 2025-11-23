import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import AppRoutes from './routing/AppRoutes'
import './App.css'

function App() {
  // Detect runtime base so routes work when the SPA is served under /users on the VM
  const basename =
    (import.meta.env.BASE_URL && import.meta.env.BASE_URL !== '/' ? import.meta.env.BASE_URL : undefined) ??
    (typeof window !== 'undefined' && window.location.pathname.startsWith('/users') ? '/users' : '/')

  return (
    <AuthProvider>
      <BrowserRouter basename={basename}>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
