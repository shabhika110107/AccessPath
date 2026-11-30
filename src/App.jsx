import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Welcome from './pages/Welcome.jsx';
import Home from './pages/Home.jsx';
import Admin from './pages/Admin.jsx';
import { getSession, isAdmin } from './services/authService.js';

function RequireAuth({ children }) {
  const session = getSession();
  if (!session) return <Navigate to="/" replace />;
  return children;
}

function RequireAdmin({ children }) {
  if (!isAdmin()) return <Navigate to="/" replace />;
  return children;
}

function RequireUser({ children }) {
  const session = getSession();
  if (!session) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Welcome />} />
        <Route path="/map" element={<RequireUser><Home /></RequireUser>} />
        <Route path="/admin" element={<RequireAdmin><Admin /></RequireAdmin>} />
        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
