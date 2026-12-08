import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ParcelCard from '../components/ParcelCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { apiFetch } from '../utils/api.js';

const STATUSES = [
  { value: 'All', label: 'All' },
  { value: 'booked', label: 'Booked' },
  { value: 'in-transit', label: 'In Transit' },
  { value: 'out-for-delivery', label: 'Out for Delivery' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
];

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [filter, setFilter] = useState('All');
  const [cancellingId, setCancellingId] = useState('');

  const handleAuthFailure = (err) => {
    if (err.status === 401) {
      logout();
      navigate('/');
      return true;
    }
    return false;
  };

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await apiFetch('/parcels/my', { token });
        if (active) setParcels(res.data);
      } catch (err) {
        if (!active || handleAuthFailure(err)) return;
        setError('Unable to load your parcels. Please try again.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  // onCancel receives trackingId; map it to the Mongo _id for the API call
  const handleCancel = async (trackingId) => {
    const target = parcels.find((p) => p.trackingId === trackingId);
    if (!target) return;
    setActionError('');
    setCancellingId(target._id);
    try {
      const res = await apiFetch(`/parcels/${target._id}/cancel`, { token, method: 'PATCH' });
      // update just that parcel in state - no full re-fetch
      setParcels((prev) => prev.map((p) => (p._id === target._id ? res.data : p)));
    } catch (err) {
      if (!handleAuthFailure(err)) setActionError(err.message);
    } finally {
      setCancellingId('');
    }
  };

  // Derived at render time; full array stays in state
  const visible = filter === 'All' ? parcels : parcels.filter((p) => p.status === filter);

  if (loading) return <p className="muted">Loading your parcels…</p>;
  if (error) return <p className="error">{error}</p>;

  return (
    <div className="parcels-page">
      <header className="page-header">
        <div><span className="eyebrow">Shipment overview</span><h1>My parcels</h1></div>
        <Link className="primary-button compact" to="/book">Book new parcel <span aria-hidden="true">+</span></Link>
      </header>

      <label className="status-filter">Filter by status
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          {STATUSES.map((status) => <option key={status.value} value={status.value}>{status.label}</option>)}
        </select>
      </label>
      {actionError && <p className="error-message" role="alert">{actionError}</p>}

      {visible.length === 0 ? (
        <div className="empty-state">
          <span aria-hidden="true">▱</span>
          <h2>No parcels found</h2>
          <p>There are no shipments in this status yet.</p>
        </div>
      ) : (
        <div className="grid">
          {visible.map((p) => (
            <ParcelCard
              key={p._id}
              trackingId={p.trackingId}
              destinationCity={p.destinationCity}
              weightKg={p.weightKg}
              serviceType={p.serviceType}
              status={p.status}
              charge={p.charge}
              onCancel={(trackingId) => handleCancel(trackingId)}
              cancelling={cancellingId === p._id}
            />
          ))}
        </div>
      )}
    </div>
  );
}
