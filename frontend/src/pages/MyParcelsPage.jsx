import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Loader2, PackagePlus, RefreshCw, Search } from 'lucide-react';
import ParcelCard from '../components/ParcelCard';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../utils/api';

const STATUS_OPTIONS = [
  { value: 'All', label: 'All' },
  { value: 'booked', label: 'booked' },
  { value: 'in-transit', label: 'in-transit' },
  { value: 'out-for-delivery', label: 'out-for-delivery' },
  { value: 'delivered', label: 'delivered' },
  { value: 'cancelled', label: 'cancelled' },
];

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState('');

  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchMyParcels = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest('/parcels/my', { token });
      const list = Array.isArray(data) ? data : data?.parcels || data?.data || [];
      setParcels(list);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setError('Unable to load your parcels. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [token, logout, navigate]);

  useEffect(() => {
    fetchMyParcels();
  }, [fetchMyParcels]);

  const handleCancelParcel = async (trackingId) => {
    const target = parcels.find((p) => p.trackingId === trackingId);
    const parcelId = target?._id || target?.id || trackingId;

    setActionMessage('');
    try {
      const response = await apiRequest(`/parcels/${parcelId}/cancel`, {
        method: 'PATCH',
        token,
      });
      const updatedParcel = response?.parcel || response?.data || response;

      // Update only that parcel in state from the API response (no full re-fetch)
      setParcels((prev) =>
        prev.map((p) =>
          p.trackingId === trackingId
            ? { ...p, ...updatedParcel, status: updatedParcel?.status || 'cancelled' }
            : p
        )
      );
      setActionMessage(`Parcel ${trackingId} has been cancelled.`);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setError(err.message || 'Unable to cancel parcel. Please try again.');
    }
  };

  // Client-side filtering derived during render without a new API request
  const filteredParcels = parcels.filter((parcel) => {
    const matchesStatus = statusFilter === 'All' || parcel.status === statusFilter;
    const query = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !query ||
      (parcel.trackingId || '').toLowerCase().includes(query) ||
      (parcel.destinationCity || '').toLowerCase().includes(query);
    return matchesStatus && matchesSearch;
  });

  const activeCount = parcels.filter(
    (p) => p.status === 'booked' || p.status === 'in-transit' || p.status === 'out-for-delivery'
  ).length;
  const deliveredCount = parcels.filter((p) => p.status === 'delivered').length;
  const totalSpend = parcels
    .filter((p) => p.status !== 'cancelled')
    .reduce((sum, p) => sum + Number(p.charge || 0), 0);

  return (
    <section>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Parcels</h1>
          <p className="page-subtitle">
            Track active shipments, review charges, and cancel eligible bookings.
          </p>
        </div>
        <Link to="/book" className="btn btn-primary">
          <PackagePlus size={17} />
          Book New Parcel
        </Link>
      </div>

      <div className="kpi-grid">
        <div className="surface-card kpi-card">
          <div className="kpi-label">Total Shipments</div>
          <div className="kpi-value">{parcels.length}</div>
        </div>
        <div className="surface-card kpi-card">
          <div className="kpi-label">Active in Network</div>
          <div className="kpi-value text-brand">{activeCount}</div>
        </div>
        <div className="surface-card kpi-card">
          <div className="kpi-label">Delivered</div>
          <div className="kpi-value text-success">{deliveredCount}</div>
        </div>
        <div className="surface-card kpi-card">
          <div className="kpi-label">Active Spend</div>
          <div className="kpi-value">₹{totalSpend}</div>
        </div>
      </div>

      <div className="surface-card filter-bar">
        <div className="filter-select-group">
          <label htmlFor="status-filter" className="filter-select-label">
            Filter by Status:
          </label>
          <select
            id="status-filter"
            className="form-control status-filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="search-box">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            className="form-control"
            placeholder="Search tracking ID or city..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {actionMessage && <div className="alert-banner alert-success">{actionMessage}</div>}

      {loading ? (
        <div className="surface-card empty-state loading-state">
          <Loader2 size={28} className="spin-icon" />
          <p className="loading-text">Loading your parcels...</p>
        </div>
      ) : error ? (
        <div className="alert-banner alert-error">
          <span>{error}</span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={fetchMyParcels}>
            <RefreshCw size={14} />
            Retry
          </button>
        </div>
      ) : filteredParcels.length === 0 ? (
        <div className="surface-card empty-state">
          <h3 className="empty-title">No matching parcels found</h3>
          <p className="empty-desc">
            Try changing the status filter or book a new shipment.
          </p>
        </div>
      ) : (
        <div className="parcel-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id || parcel.trackingId}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={handleCancelParcel}
            />
          ))}
        </div>
      )}
    </section>
  );
}
