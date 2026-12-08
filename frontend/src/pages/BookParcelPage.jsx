import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, PackagePlus, Receipt, Truck, Zap } from 'lucide-react';
import { useParcels } from '../context/ParcelContext';
import { DESTINATION_CITIES } from '../utils/mockData';
import { calculateParcelCharge, getChargeBreakdown } from '../utils/pricing';

const QUICK_WEIGHTS = [0.5, 1, 2, 5, 10];

export default function BookParcelPage() {
  const { hubs, bookParcel } = useParcels();

  const [originHub, setOriginHub] = useState(hubs[0]?.name || 'Ahmedabad Central Hub');
  const [destinationCity, setDestinationCity] = useState('Surat');
  const [weightKg, setWeightKg] = useState('2');
  const [serviceType, setServiceType] = useState('express');
  const [bookedParcel, setBookedParcel] = useState(null);
  const [error, setError] = useState('');

  // Derived during render from controlled state (not stored in separate state)
  const estimatedCharge = calculateParcelCharge(weightKg, serviceType);
  const breakdown = getChargeBreakdown(weightKg, serviceType);

  const handleSubmit = (e) => {
    e.preventDefault();
    const numericWeight = Number(weightKg);

    if (!originHub) {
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
    const created = bookParcel({
      originHub,
      destinationCity,
      weightKg: numericWeight,
      serviceType,
    });
    setBookedParcel(created);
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
              Parcel <strong>{bookedParcel.trackingId}</strong> booked to{' '}
              <strong>{bookedParcel.destinationCity}</strong> for{' '}
              <strong>₹{bookedParcel.charge}</strong>!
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
              value={originHub}
              onChange={(e) => setOriginHub(e.target.value)}
            >
              {hubs.map((hub) => (
                <option key={hub.id} value={hub.name}>
                  {hub.name} ({hub.city} - {hub.pincode})
                </option>
              ))}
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

          <button type="submit" className="btn btn-primary w-full">
            <PackagePlus size={18} />
            Confirm &amp; Book Parcel
          </button>
        </form>

        <aside className="surface-card quote-card">
          <div className="quote-header">
            <Receipt size={18} color="#2563eb" />
            <h2 className="quote-title">Live Shipment Quote</h2>
          </div>

          <div className="quote-route">
            <span className="quote-origin">{originHub.split(' ')[0]} Hub</span>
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
