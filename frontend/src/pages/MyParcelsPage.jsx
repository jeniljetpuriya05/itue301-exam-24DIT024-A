import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PackagePlus, Search } from 'lucide-react';
import ParcelCard from '../components/ParcelCard';
import { useParcels } from '../context/ParcelContext';

const STATUS_FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'booked', label: 'Booked' },
  { value: 'in-transit', label: 'In-Transit' },
  { value: 'out-for-delivery', label: 'Out for Delivery' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
];

export default function MyParcelsPage() {
  const { parcels, cancelParcel } = useParcels();
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredParcels = parcels.filter((parcel) => {
    const matchesStatus = statusFilter === 'all' || parcel.status === statusFilter;
    const query = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !query ||
      parcel.trackingId.toLowerCase().includes(query) ||
      parcel.destinationCity.toLowerCase().includes(query);
    return matchesStatus && matchesSearch;
  });

  const activeCount = parcels.filter(
    (p) => p.status === 'booked' || p.status === 'in-transit' || p.status === 'out-for-delivery'
  ).length;
  const deliveredCount = parcels.filter((p) => p.status === 'delivered').length;
  const totalSpend = parcels
    .filter((p) => p.status !== 'cancelled')
    .reduce((sum, p) => sum + p.charge, 0);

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
        <div className="filter-pills">
          {STATUS_FILTERS.map((filter) => (
            <button
              key={filter.value}
              type="button"
              className={`filter-pill ${statusFilter === filter.value ? 'active' : ''}`}
              onClick={() => setStatusFilter(filter.value)}
            >
              {filter.label}
            </button>
          ))}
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

      {filteredParcels.length === 0 ? (
        <div className="surface-card empty-state">
          <h3 className="empty-title">No matching parcels found</h3>
          <p className="empty-desc">
            Try clearing your search filter or book a new shipment.
          </p>
        </div>
      ) : (
        <div className="parcel-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel.trackingId}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={cancelParcel}
            />
          ))}
        </div>
      )}
    </section>
  );
}
