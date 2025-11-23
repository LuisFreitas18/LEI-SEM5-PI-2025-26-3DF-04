import { AuthProvider } from './contexts/AuthContext'
import AppRoutes from './routing/AppRoutes'
import './App.css'
import { BrowserRouter } from 'react-router-dom'

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
