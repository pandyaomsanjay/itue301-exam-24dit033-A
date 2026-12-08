import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import NavBar from './components/NavBar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import LoginPage from './pages/LoginPage.jsx';
import BookParcelPage from './pages/BookParcelPage.jsx';
import MyParcelsPage from './pages/MyParcelsPage.jsx';
import { useAuth } from './context/AuthContext.jsx';

// Lazy-loaded: emitted as a separate chunk, downloaded only when /agent is opened
const AgentPanel = lazy(() => import('./pages/AgentPanel.jsx'));

export default function App() {
  const { role } = useAuth();

  return (
    <>
      <NavBar />
      <main className="container">
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route path="/book" element={<ProtectedRoute><BookParcelPage /></ProtectedRoute>} />
          <Route path="/my-parcels" element={<ProtectedRoute><MyParcelsPage /></ProtectedRoute>} />
          <Route
            path="/agent"
            element={
              <ProtectedRoute>
                {role === 'agent' ? (
                  <Suspense fallback={<p className="muted" role="status">Loading agent tools…</p>}>
                    <AgentPanel />
                  </Suspense>
                ) : (
                  <Navigate to="/my-parcels" replace />
                )}
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  );
}
