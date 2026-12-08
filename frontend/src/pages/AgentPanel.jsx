import { ShieldCheck, Truck } from 'lucide-react';
import { useParcels } from '../context/ParcelContext';

const ALLOWED_STATUSES = ['booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];

/**
 * Lazy-loaded AgentPanel (separate Vite bundle chunk via React.lazy).
 * Accessible only to users with role === 'agent'.
 */
export default function AgentPanel() {
  const { parcels, updateParcelStatus } = useParcels();

  return (
    <section>
      <div className="page-header">
        <div>
          <div className="agent-badge">
            <ShieldCheck size={14} />
            Lazy-Loaded Agent Dispatch Console
          </div>
          <h1 className="page-title">Delivery Agent Panel</h1>
          <p className="page-subtitle">
            Update live parcel statuses across regional hubs without overwriting concurrent dispatches.
          </p>
        </div>
      </div>

      <div className="surface-card agent-table-card">
        <table className="agent-table">
          <thead>
            <tr>
              <th>Tracking ID</th>
              <th>Destination</th>
              <th>Service</th>
              <th>Weight</th>
              <th>Current Status</th>
              <th>Update Status</th>
            </tr>
          </thead>
          <tbody>
            {parcels.map((parcel) => (
              <tr key={parcel.trackingId}>
                <td className="agent-tracking-cell">
                  <span className="icon-inline">
                    <Truck size={15} color="#2563eb" />
                    {parcel.trackingId}
                  </span>
                </td>
                <td>{parcel.destinationCity}</td>
                <td className="text-capitalize">{parcel.serviceType}</td>
                <td>{parcel.weightKg} kg</td>
                <td className="text-capitalize text-strong">{parcel.status}</td>
                <td>
                  <select
                    aria-label={`Status for ${parcel.trackingId}`}
                    className="form-control agent-status-select"
                    value={parcel.status}
                    onChange={(e) => updateParcelStatus(parcel.trackingId, e.target.value)}
                  >
                    {ALLOWED_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
