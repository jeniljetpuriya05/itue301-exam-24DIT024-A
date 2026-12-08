import { Link, Navigate } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

/**
 * Guards routes requiring authentication and optional role authorization.
 * Redirects unauthenticated users (no token) to /.
 */
export default function ProtectedRoute({ children, requiredRole }) {
  const { token, role } = useAuth();

  if (!token) {
    return <Navigate to="/" replace />;
  }

  if (requiredRole && role !== requiredRole) {
    return (
      <div className="surface-card empty-state restricted-card">
        <div className="restricted-icon">
          <ShieldAlert size={26} />
        </div>
        <h2 className="restricted-title">Agent Access Required</h2>
        <p className="restricted-desc">
          This route requires the <strong>{requiredRole}</strong> role. You are currently signed in
          as <strong>{role || 'customer'}</strong>.
        </p>
        <div className="restricted-actions">
          <Link to="/my-parcels" className="btn btn-secondary">
            Go to My Parcels
          </Link>
          <Link to="/" className="btn btn-primary">
            Switch Account
          </Link>
        </div>
      </div>
    );
  }

  return children;
}
