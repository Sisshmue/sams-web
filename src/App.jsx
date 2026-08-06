import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout.jsx' // Import your layout (adjust path if you move it to src/components/Layout)
import Dashboard from './pages/Dashboard.jsx'
import Inventory from './pages/Inventory.jsx'

function App() {
  return (
    <Layout>
      <Routes>
        {/* Render Dashboard component when path is exact / */}
        <Route path="/" element={<Dashboard />} />

        {/* Render Inventory component when path is /inventory */}
        <Route path="/inventory" element={<Inventory />} />
      </Routes>
    </Layout>
  )
}

export default App
