import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Loader2, PackagePlus, Receipt, Truck, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../utils/api';
import { DESTINATION_CITIES, INITIAL_HUBS } from '../utils/mockData';
import { calculateParcelCharge, getChargeBreakdown } from '../utils/pricing';

const QUICK_WEIGHTS = [0.5, 1, 2, 5, 10];

export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState(INITIAL_HUBS);
  const [originHubId, setOriginHubId] = useState(INITIAL_HUBS[0]?.id || '');
  const [destinationCity, setDestinationCity] = useState('Surat');
  const [weightKg, setWeightKg] = useState('2');
  const [serviceType, setServiceType] = useState('express');

  const [submitting, setSubmitting] = useState(false);
  const [bookedParcel, setBookedParcel] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;
    async function loadHubs() {
      try {
        const data = await apiRequest('/hubs', { token });
        const list = Array.isArray(data) ? data : data?.hubs || data?.data || [];
        if (!ignore && list.length > 0) {
          setHubs(list);
          setOriginHubId(list[0]._id || list[0].id);
        }
      } catch {
        // Keep initial hubs if backend /hubs is not yet reachable
      }
    }
    loadHubs();
    return () => {
      ignore = true;
    };
  }, [token]);

  // Derived during render from controlled state (not stored in separate state)
  const estimatedCharge = calculateParcelCharge(weightKg, serviceType);
  const breakdown = getChargeBreakdown(weightKg, serviceType);

  const selectedHub = hubs.find((h) => (h._id || h.id) === originHubId) || hubs[0];

  const handleSubmit = async (e) => {
    e.preventDefault();
    const numericWeight = Number(weightKg);

    if (!originHubId) {
      setError('Please select an origin hub.');
      return;
    }
    if (!destinationCity.trim()) {
      setError('Please enter a destination city.');
      return;
    }
    if (!Number.isFinite(numericWeight) || numericWeight <= 0 || numericWeight > 100) {
      setError('Please enter a valid parcel weight between 0.1 kg and 100 kg.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const response = await apiRequest('/parcels', {
        method: 'POST',
        token,
        body: {
          originHubId,
          destinationCity: destinationCity.trim(),
          weightKg: numericWeight,
          serviceType,
        },
      });
      const created = response?.parcel || response?.data || response;
      setBookedParcel(created);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setError(err.message || 'Unable to book parcel. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section>
      <div className="page-header">
        <div>
          <h1 className="page-title">Book a New Parcel</h1>
          <p className="page-subtitle">
            Select your dispatch hub, destination, and weight for an instant transparent quote.
          </p>
        </div>
        <Link to="/my-parcels" className="btn btn-secondary">
          View My Parcels
        </Link>
      </div>

      {bookedParcel && (
        <div className="alert-banner alert-success">
          <div className="icon-inline">
            <CheckCircle2 size={20} />
            <span>
              Parcel booked! Tracking ID: <strong>{bookedParcel.trackingId}</strong> to{' '}
              <strong>{bookedParcel.destinationCity}</strong> (₹{bookedParcel.charge ?? estimatedCharge})
            </span>
          </div>
          <Link to="/my-parcels" className="btn btn-primary btn-sm">
            Track Parcel
            <ArrowRight size={14} />
          </Link>
        </div>
      )}

      {error && <div className="alert-banner alert-error">{error}</div>}

      <div className="book-layout">
        <form className="surface-card book-form-card" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="origin-hub" className="form-label">
              Origin Hub
            </label>
            <select
              id="origin-hub"
              className="form-control"
              value={originHubId}
              onChange={(e) => setOriginHubId(e.target.value)}
            >
              {hubs.map((hub) => {
                const hubKey = hub._id || hub.id;
                return (
                  <option key={hubKey} value={hubKey}>
                    {hub.name} ({hub.city} - {hub.pincode})
                  </option>
                );
              })}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="destination-city" className="form-label">
              Destination City
            </label>
            <input
              id="destination-city"
              type="text"
              list="destination-cities"
              className="form-control"
              value={destinationCity}
              onChange={(e) => setDestinationCity(e.target.value)}
              placeholder="e.g. Surat, Mumbai, Vadodara"
              required
            />
            <datalist id="destination-cities">
              {DESTINATION_CITIES.map((city) => (
                <option key={city} value={city} />
              ))}
            </datalist>
          </div>

          <div className="form-group">
            <label htmlFor="weight-kg" className="form-label">
              Parcel Weight (kg)
            </label>
            <input
              id="weight-kg"
              type="number"
              min="0.1"
              max="100"
              step="0.1"
              className="form-control"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              placeholder="Enter weight in kg"
              required
            />
            <div className="weight-chips">
              {QUICK_WEIGHTS.map((w) => (
                <button
                  key={w}
                  type="button"
                  className={`weight-chip ${Number(weightKg) === w ? 'active' : ''}`}
                  onClick={() => setWeightKg(String(w))}
                >
                  {w} kg
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <span className="form-label">Service Type</span>
            <div className="service-toggle">
              <button
                type="button"
                className={`service-option ${serviceType === 'standard' ? 'selected' : ''}`}
                onClick={() => setServiceType('standard')}
              >
                <div className="service-option-title">
                  <Truck size={16} color="#2563eb" />
                  Standard
                </div>
                <div className="service-option-sub">2–4 business days · Base rate</div>
              </button>

              <button
                type="button"
                className={`service-option ${serviceType === 'express' ? 'selected' : ''}`}
                onClick={() => setServiceType('express')}
              >
                <div className="service-option-title">
                  <Zap size={16} color="#ea580c" />
                  Express
                </div>
                <div className="service-option-sub">Next-day priority · 1.5× rate</div>
              </button>
            </div>
          </div>

          <div className="estimate-banner">
            <span>Estimated charge: ₹{estimatedCharge}</span>
            <span className="estimate-service-tag">{serviceType}</span>
          </div>

          <button type="submit" className="btn btn-primary w-full" disabled={submitting}>
            {submitting ? <Loader2 size={18} className="spin-icon" /> : <PackagePlus size={18} />}
            {submitting ? 'Booking Parcel...' : 'Confirm & Book Parcel'}
          </button>
        </form>

        <aside className="surface-card quote-card">
          <div className="quote-header">
            <Receipt size={18} color="#2563eb" />
            <h2 className="quote-title">Live Shipment Quote</h2>
          </div>

          <div className="quote-route">
            <span className="quote-origin">
              {(selectedHub?.name || 'Origin').split(' ')[0]} Hub
            </span>
            <ArrowRight size={16} color="#2563eb" />
            <span className="quote-dest">{destinationCity || 'Destination'}</span>
          </div>

          <div className="quote-row">
            <span>Base Booking Fee</span>
            <strong>₹{breakdown.baseFee}</strong>
          </div>
          <div className="quote-row">
            <span>Weight Charge ({Number(weightKg) > 0 ? weightKg : 0} kg × ₹20)</span>
            <strong>₹{Math.round(breakdown.weightFee)}</strong>
          </div>
          <div className="quote-row">
            <span>Express Priority (×1.5)</span>
            <strong>
              {serviceType === 'express' ? `+₹${Math.round(breakdown.expressSurcharge)}` : '₹0'}
            </strong>
          </div>

          <div className="quote-total">
            <span className="text-strong">Estimated charge:</span>
            <span className="quote-price">₹{estimatedCharge}</span>
          </div>

          <p className="quote-formula-note">
            Formula: ₹50 + ₹20 × weight (kg), multiplied by 1.5 for Express, rounded to the
            nearest rupee.
          </p>
        </aside>
      </div>
    </section>
  );
}
