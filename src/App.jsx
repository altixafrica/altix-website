import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import PlaceholderPage from './pages/PlaceholderPage'
import AdminLogin from './pages/admin/AdminLogin'
import AdminDashboard from './pages/admin/AdminDashboard'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/about" element={<PlaceholderPage title="About Altix Africa" />} />
      <Route path="/ventures" element={<PlaceholderPage title="Our Ventures" />} />
      <Route path="/agency" element={<PlaceholderPage title="Altix Digital Agency" />} />
      <Route path="/careers" element={<PlaceholderPage title="Careers at Altix" />} />
      <Route path="/insights" element={<PlaceholderPage title="Insights" />} />
      <Route path="/contact" element={<PlaceholderPage title="Contact Altix Africa" />} />
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin" element={<AdminDashboard />} />
      <Route path="*" element={<PlaceholderPage title="Page not found" />} />
    </Routes>
  )
}
