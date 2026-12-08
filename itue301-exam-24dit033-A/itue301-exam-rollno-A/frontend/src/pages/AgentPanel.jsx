import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { apiFetch } from '../utils/api.js';

const STATUSES = [
  { value: 'in-transit', label: 'In Transit' },
  { value: 'out-for-delivery', label: 'Out for Delivery' },
  { value: 'delivered', label: 'Delivered' },
];

export default function AgentPanel() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [parcelId, setParcelId] = useState('');
  const [status, setStatus] = useState(STATUSES[0].value);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const result = await apiFetch(`/parcels/${encodeURIComponent(parcelId.trim())}/status`, {
        token,
        method: 'PATCH',
        body: { status },
      });
      setSuccess(`Parcel ${result.data.trackingId} updated to ${result.data.status.replaceAll('-', ' ')}.`);
      setParcelId('');
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="agent-page">
      <header className="page-header">
        <div><span className="eyebrow">Shipment operations</span><h1>Agent Panel</h1></div>
      </header>
      <form className="agent-form" onSubmit={handleSubmit}>
        <div className="section-heading">
          <span className="step-number" aria-hidden="true">↻</span>
          <div><h2>Update parcel status</h2><p>Move a parcel to its next delivery stage.</p></div>
        </div>
        <label>Parcel ID
          <input value={parcelId} onChange={(event) => setParcelId(event.target.value)} placeholder="Enter the parcel MongoDB ID" required />
        </label>
        <p className="field-hint">The current status API requires the parcel’s database ID, not its tracking number.</p>
        <label>New status
          <select value={status} onChange={(event) => setStatus(event.target.value)}>
            {STATUSES.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
        </label>
        {error && <p className="error-message" role="alert">{error}</p>}
        {success && <p className="success-message" role="status">{success}</p>}
        <button className="primary-button" type="submit" disabled={loading}>
          {loading ? 'Updating…' : 'Update status'}
        </button>
      </form>
    </div>
  );
}
