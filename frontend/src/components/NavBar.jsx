import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Box, LogIn, LogOut, PackagePlus, ShieldCheck, Truck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { customer, token, role, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to={token ? '/my-parcels' : '/'} className="brand-link">
          <span className="brand-logo">
            <Truck size={19} />
          </span>
          <span>SwiftParcel</span>
          <span className="brand-badge">Express</span>
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          <Link to="/" className={`nav-link ${isActive('/') ? 'active' : ''}`}>
            <LogIn size={16} />
            Login
          </Link>
          <Link to="/book" className={`nav-link ${isActive('/book') ? 'active' : ''}`}>
            <PackagePlus size={16} />
            Book Parcel
          </Link>
          <Link to="/my-parcels" className={`nav-link ${isActive('/my-parcels') ? 'active' : ''}`}>
            <Box size={16} />
            My Parcels
          </Link>
          <Link to="/agent" className={`nav-link ${isActive('/agent') ? 'active' : ''}`}>
            <ShieldCheck size={16} />
            Agent Panel
          </Link>
        </nav>

        <div className="nav-user-area">
          {token ? (
            <>
              <div className="user-chip">
                <span className="nav-user-name">{customer?.name || 'User'}</span>
                <span className="role-pill">{role || 'customer'}</span>
              </div>
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
                <LogOut size={15} />
                Logout
              </button>
            </>
          ) : (
            <Link to="/" className="btn btn-primary btn-sm">
              Sign In
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
