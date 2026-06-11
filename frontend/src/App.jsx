import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Login from './components/Login';
import Signup from './components/Signup';
import AdminDashboard from './components/AdminDashboard';
import ManagerDashboard from './components/ManagerDashboard';
import UserDashboard from './components/UserDashboard';
import HierarchyManager from './components/HierarchyManager';
import FloorPlanUpload from './components/FloorPlanUpload';
import BulkImport from './components/BulkImport';
import FloorPlanLabeler from './components/FloorPlanLabeler';
import UnifiedSiteSubmission from './components/UnifiedSiteSubmission';
import ProtectedRoute from './components/ProtectedRoute';
import './index.css';

function App() {
  const [isLoggedIn, setIsLoggedIn] = React.useState(!!localStorage.getItem('user'));

  React.useEffect(() => {
    // Listen for changes to auth state
    const handleAuthChange = () => {
      setIsLoggedIn(!!localStorage.getItem('user'));
    };
    window.addEventListener('storage', handleAuthChange);
    return () => window.removeEventListener('storage', handleAuthChange);
  }, []);

  return (
    <Router>
      <div className={`app-wrapper ${isLoggedIn ? 'has-sidebar' : 'no-sidebar'}`}>
        <Navbar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            {/* Protected Admin Routes */}
            <Route element={<ProtectedRoute allowedRoles={['ROLE_ADMIN']} />}>
              <Route path="/admin" element={<AdminDashboard />} />
            </Route>

            {/* Protected Management/Submission Routes */}
            <Route element={<ProtectedRoute allowedRoles={['ROLE_USER', 'ROLE_MANAGER', 'ROLE_ADMIN']} />}>
              <Route path="/management" element={<HierarchyManager />} />
              <Route path="/unified-submit" element={<UnifiedSiteSubmission />} />
              <Route path="/upload-plan/:floorId" element={<FloorPlanUpload />} />
              <Route path="/bulk-import/:floorId" element={<BulkImport />} />
              <Route path="/labeler/:floorId" element={<FloorPlanLabeler />} />
            </Route>

            {/* Protected Manager/Admin Routes */}
            <Route element={<ProtectedRoute allowedRoles={['ROLE_MANAGER', 'ROLE_ADMIN']} />}>
              <Route path="/manager" element={<ManagerDashboard />} />
            </Route>

            {/* Protected User Routes */}
            <Route element={<ProtectedRoute allowedRoles={['ROLE_USER', 'ROLE_MANAGER', 'ROLE_ADMIN']} />}>
              <Route path="/user" element={<UserDashboard />} />
            </Route>

            {/* Redirect old paths if any */}
            <Route path="/admin-dashboard" element={<Navigate to="/admin" replace />} />
            <Route path="/user-dashboard" element={<Navigate to="/user" replace />} />
            <Route path="/manager-dashboard" element={<Navigate to="/manager" replace />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
