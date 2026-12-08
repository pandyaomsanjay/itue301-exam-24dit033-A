// Colour map for the status pill badge
const STATUS_COLORS = {
  booked: '#2563eb',            // blue
  'in-transit': '#ea580c',      // orange
  'out-for-delivery': '#7c3aed',// purple
  delivered: '#16a34a',         // green
  cancelled: '#6b7280',         // grey
};

// Presentational only: receives data + onCancel callback, never calls the API.
export default function ParcelCard({ trackingId, destinationCity, weightKg, serviceType, status, charge, onCancel, cancelling = false }) {
  return (
    <div className="card">
      <div className="card-head">
        <div>
          <span className="tracking-label">Tracking ID</span>
          <strong className="tracking-id">{trackingId}</strong>
        </div>
        <span className="pill" style={{ background: STATUS_COLORS[status] || '#6b7280' }}>{status.replaceAll('-', ' ')}</span>
      </div>

      <div className="route">
        <span className="route-icon" aria-hidden="true">⌖</span>
        <div>
          <span className="detail-label">Destination</span>
          <b>{destinationCity}</b>
        </div>
      </div>

      <div className="card-details">
        <div><span>Weight</span><b>{weightKg} kg</b></div>
        <div><span>Service</span><b>{serviceType}</b></div>
        <div><span>Charge</span><b>₹{charge}</b></div>
      </div>

      {serviceType === 'express' && <span className="tag-express">EXPRESS</span>}

      {status === 'booked' && (
        <button className="card-action" type="button" disabled={cancelling} onClick={() => onCancel(trackingId)}>
          {cancelling ? 'Cancelling…' : 'Cancel shipment'}
        </button>
      )}
    </div>
  );
}
