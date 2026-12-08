import { useState } from 'react';
import { Check, Copy, MapPin, Package, Scale, Truck, XCircle, Zap } from 'lucide-react';

const STATUS_COLOR_MAP = {
  booked: { className: 'status-booked', label: 'Booked' },
  'in-transit': { className: 'status-in-transit', label: 'In-Transit' },
  'out-for-delivery': { className: 'status-out-for-delivery', label: 'Out for Delivery' },
  delivered: { className: 'status-delivered', label: 'Delivered' },
  cancelled: { className: 'status-cancelled', label: 'Cancelled' },
};

/**
 * Presentational ParcelCard component.
 * Accepts parcel details and an onCancel callback; never performs API calls directly.
 */
export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const [copied, setCopied] = useState(false);

  const badgeInfo = STATUS_COLOR_MAP[status] || STATUS_COLOR_MAP.booked;
  const isExpress = serviceType === 'express';
  const canCancel = status === 'booked';

  const handleCopyId = async () => {
    try {
      await navigator.clipboard.writeText(trackingId);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard API may be unavailable in non-HTTPS contexts
    }
  };

  return (
    <article className="surface-card parcel-card" data-testid={`parcel-card-${trackingId}`}>
      <div className="parcel-card-top">
        <div>
          <div className="parcel-id-row">
            <Package size={17} color="#2563eb" />
            <span className="tracking-id">{trackingId}</span>
            <button
              type="button"
              onClick={handleCopyId}
              title="Copy tracking ID"
              className={`copy-id-btn ${copied ? 'copied' : ''}`}
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
            </button>
          </div>
          <div className="parcel-destination-row">
            <MapPin size={14} color="#64748b" />
            <span>Destination: {destinationCity}</span>
          </div>
        </div>

        <div className="badge-row">
          {isExpress && (
            <span className="express-tag">
              <Zap size={12} />
              EXPRESS
            </span>
          )}
          <span className={`status-pill ${badgeInfo.className}`}>
            <span className="status-dot" />
            {badgeInfo.label}
          </span>
        </div>
      </div>

      <div className="parcel-meta-grid">
        <div>
          <div className="meta-item-label">Weight</div>
          <div className="meta-item-value parcel-meta-value-icon">
            <Scale size={14} color="#64748b" />
            {weightKg} kg
          </div>
        </div>

        <div>
          <div className="meta-item-label">Service</div>
          <div className="meta-item-value parcel-meta-value-icon text-capitalize">
            <Truck size={14} color="#64748b" />
            {serviceType}
          </div>
        </div>

        <div>
          <div className="meta-item-label">Status</div>
          <div className="meta-item-value text-capitalize">{status}</div>
        </div>

        <div>
          <div className="meta-item-label">Charge</div>
          <div className="meta-item-value text-brand">₹{charge}</div>
        </div>
      </div>

      <div className="parcel-card-footer">
        <span className="parcel-footer-note">
          {canCancel ? 'Eligible for free cancellation' : 'Cancellation locked'}
        </span>

        {canCancel && (
          <button
            type="button"
            className="btn btn-danger-outline btn-sm"
            onClick={() => onCancel && onCancel(trackingId)}
          >
            <XCircle size={15} />
            Cancel
          </button>
        )}
      </div>
    </article>
  );
}
