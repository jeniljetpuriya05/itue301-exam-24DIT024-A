import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { ParcelProvider } from './context/ParcelContext';
import BookParcelPage from './pages/BookParcelPage';
import LoginPage from './pages/LoginPage';
import MyParcelsPage from './pages/MyParcelsPage';

// Lazy-loaded AgentPanel so Vite emits a separate bundle chunk
const AgentPanel = lazy(() => import('./pages/AgentPanel'));

function RouteLoadingFallback() {
  return (
    <div className="surface-card empty-state route-fallback">
      <p className="route-fallback-text">Loading Agent Dispatch Console...</p>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ParcelProvider>
        <BrowserRouter>
          <div className="app-shell">
            <NavBar />
            <main className="main-container">
              <Suspense fallback={<RouteLoadingFallback />}>
                <Routes>
                  <Route path="/" element={<LoginPage />} />
                  <Route
                    path="/book"
                    element={
                      <ProtectedRoute>
                        <BookParcelPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/my-parcels"
                    element={
                      <ProtectedRoute>
                        <MyParcelsPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/agent"
                    element={
                      <ProtectedRoute requiredRole="agent">
                        <AgentPanel />
                      </ProtectedRoute>
                    }
                  />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Suspense>
            </main>
            <footer className="footer">
              SwiftParcel Regional Courier Platform · Task 1 (React Architecture, Routing &amp; State)
            </footer>
          </div>
        </BrowserRouter>
      </ParcelProvider>
    </AuthProvider>
  );
}
