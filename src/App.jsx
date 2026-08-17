import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Inventory from './pages/Inventory.jsx';
import Assignments from './pages/Assignments.jsx';
import Maintenance from './pages/Maintenance.jsx';
import Users from './pages/Users.jsx';
import DepartmentsRoles from './pages/DepartmentsRoles.jsx';
import ActivityLogs from './pages/ActivityLogs.jsx';
import Auth from './pages/Auth.jsx';

function App() {
  const token = localStorage.getItem('authToken');

  if (!token) {
    return (
      <Routes>
        <Route path="/login" element={<Auth />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/inventory" element={<Inventory />} />
        <Route path="/assignments" element={<Assignments />} />
        <Route path="/maintenance" element={<Maintenance />} />
        <Route path="/users" element={<Users />} />
        <Route path="/departments-roles" element={<DepartmentsRoles />} />
        <Route path="/activity-logs" element={<ActivityLogs />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}

export default App;
