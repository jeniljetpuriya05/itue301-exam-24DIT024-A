import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Clock, Loader2, MapPin, ShieldCheck, Truck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../utils/api';
import { DEMO_USERS } from '../utils/mockData';

export default function LoginPage() {
  const { login, token, customer, role, logout } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('aarav.patel@swiftparcel.in');
  const [password, setPassword] = useState('swift@123');
  const [selectedRole, setSelectedRole] = useState('customer');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password.');
      return;
    }

    setError('');
    setLoading(true);
    try {
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: { email: email.trim(), password },
      });

      const loggedUser = data.customer || data.user || { email: email.trim(), role: data.role || selectedRole };
      const resolvedRole = data.role || loggedUser.role || selectedRole;

      login({
        customer: loggedUser,
        token: data.token,
        role: resolvedRole,
      });

      navigate(resolvedRole === 'agent' ? '/agent' : '/my-parcels');
    } catch (err) {
      setError(err.message || 'Unable to sign in. Check credentials or use Quick Demo below.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = (demoUser) => {
    login({
      customer: {
        name: demoUser.name,
        email: demoUser.email,
        phone: demoUser.phone,
        role: demoUser.role,
      },
      token: `demo-jwt-${demoUser.role}-${Date.now()}`,
      role: demoUser.role,
    });

    navigate(demoUser.role === 'agent' ? '/agent' : '/my-parcels');
  };

  return (
    <section className="login-grid">
      <div className="hero-panel">
        <div>
          <span className="hero-tag">
            <Truck size={14} />
            Regional Courier Platform
          </span>
          <h1 className="hero-title">
            Fast, transparent parcel booking &amp; live hub tracking.
          </h1>
          <p className="hero-desc">
            Replace phone bookings and spreadsheets with instant rate calculation, real-time
            parcel status pills, and dedicated delivery agent dispatch.
          </p>
        </div>

        <div className="feature-list">
          <div className="feature-item">
            <span className="feature-icon">
              <Clock size={18} />
            </span>
            <div>
              <strong className="feature-title">Instant Charge Estimation</strong>
              <p className="feature-desc">
                Live pricing updates as you adjust weight and Standard vs. Express service.
              </p>
            </div>
          </div>

          <div className="feature-item">
            <span className="feature-icon">
              <MapPin size={18} />
            </span>
            <div>
              <strong className="feature-title">5 Regional Operational Hubs</strong>
              <p className="feature-desc">
                Book from Ahmedabad, Surat, Vadodara, Rajkot, or Anand with full visibility.
              </p>
            </div>
          </div>

          <div className="feature-item">
            <span className="feature-icon">
              <ShieldCheck size={18} />
            </span>
            <div>
              <strong className="feature-title">Role-Based Dispatch Access</strong>
              <p className="feature-desc">
                Protected customer booking routes and a lazy-loaded Agent Panel for couriers.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="surface-card login-card">
        <h2 className="login-title">Sign in to SwiftParcel</h2>
        <p className="login-subtitle">
          Sign in with your account or use a one-click demo profile below.
        </p>

        {token && (
          <div className="alert-banner alert-success">
            <span className="icon-inline">
              <CheckCircle2 size={17} />
              Signed in as <strong>{customer?.name || customer?.email}</strong> ({role})
            </span>
            <button type="button" className="btn btn-secondary btn-sm" onClick={logout}>
              Switch
            </button>
          </div>
        )}

        {error && <div className="alert-banner alert-error">{error}</div>}

        <form onSubmit={handleLoginSubmit}>
          <div className="form-group">
            <label htmlFor="login-email" className="form-label">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              className="form-control"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@swiftparcel.in"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="login-password" className="form-label">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="login-role" className="form-label">
              Account Role (Demo fallback)
            </label>
            <select
              id="login-role"
              className="form-control"
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
            >
              <option value="customer">Customer</option>
              <option value="agent">Delivery Agent</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <button type="submit" className="btn btn-primary w-full mt-xs" disabled={loading}>
            {loading ? <Loader2 size={16} className="spin-icon" /> : null}
            {loading ? 'Signing in...' : 'Continue to Dashboard'}
            {!loading && <ArrowRight size={16} />}
          </button>
        </form>

        <div className="demo-section">
          <div className="demo-heading">Quick Demo Accounts</div>
          <div className="demo-grid">
            {DEMO_USERS.map((demo) => (
              <button
                key={demo.role}
                type="button"
                className="demo-btn"
                onClick={() => handleDemoLogin(demo)}
              >
                {demo.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
