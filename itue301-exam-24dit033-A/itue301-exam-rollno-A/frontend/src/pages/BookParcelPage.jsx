import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { apiFetch, estimateCharge } from '../utils/api.js';

export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [serviceType, setServiceType] = useState('standard');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [hubsError, setHubsError] = useState('');
  const [trackingId, setTrackingId] = useState('');

  // Derived during render - NOT stored in state
  const estimate = estimateCharge(weightKg, serviceType);

  useEffect(() => {
    apiFetch('/hubs')
      .then((res) => {
        const operational = res.data.filter((h) => h.isOperational);
        setHubs(operational);
        if (operational.length) setOriginHubId(operational[0]._id);
      })
      .catch(() => setHubsError('Unable to load hubs. Please try again.'));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setTrackingId('');
    setSubmitting(true);
    try {
      const res = await apiFetch('/parcels', {
        token,
        method: 'POST',
        body: { originHubId, destinationCity, weightKg: Number(weightKg), serviceType },
      });
      setTrackingId(res.data.trackingId);
      setDestinationCity('');
      setWeightKg('');
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="booking-page">
      <header className="page-header">
        <div>
          <span className="eyebrow">New shipment</span>
          <h1>Book a parcel</h1>
        </div>
      </header>
      <div className="booking-layout">
        <form id="booking-form" className="booking-form" onSubmit={handleSubmit}>
          <div className="section-heading">
            <span className="step-number">1</span>
            <div><h2>Shipment details</h2><p>Where is your parcel going?</p></div>
          </div>
          <div className="form-grid">
            <label>Origin hub
              <select value={originHubId} onChange={(e) => setOriginHubId(e.target.value)} required disabled={hubs.length === 0}>
                {hubs.map((h) => <option key={h._id} value={h._id}>{h.name} – {h.city}</option>)}
              </select>
            </label>
            <label>Destination city
              <input value={destinationCity} onChange={(e) => setDestinationCity(e.target.value)} placeholder="Enter city" required />
            </label>
          </div>
          <div className="section-heading">
            <span className="step-number">2</span>
            <div><h2>Package & service</h2><p>Choose the right delivery speed.</p></div>
          </div>
          <label>Weight (kg)
            <input type="number" step="0.1" min="0.1" max="30" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} placeholder="0.0" required />
          </label>
          <div className="service-options">
            <label className={serviceType === 'standard' ? 'service-option selected' : 'service-option'}>
              <input type="radio" name="service" value="standard" checked={serviceType === 'standard'} onChange={(e) => setServiceType(e.target.value)} />
              <span><b>Standard</b><small>3–5 business days</small></span>
            </label>
            <label className={serviceType === 'express' ? 'service-option selected' : 'service-option'}>
              <input type="radio" name="service" value="express" checked={serviceType === 'express'} onChange={(e) => setServiceType(e.target.value)} />
              <span><b>Express</b><small>1–2 business days</small></span>
            </label>
          </div>
          {hubsError && <p className="error-message" role="alert">{hubsError}</p>}
          {error && <p className="error-message">{error}</p>}
          {trackingId && <p className="success-message" role="status">Parcel booked! Tracking ID: <b>{trackingId}</b></p>}
        </form>
        <aside className="booking-summary">
          <span className="summary-label">Shipment summary</span>
          <div className="summary-route">
            <div><span className="summary-dot"></span><small>Origin</small><b>{hubs.find((h) => h._id === originHubId)?.city || 'Select hub'}</b></div>
            <div className="summary-line"></div>
            <div><span className="summary-dot destination"></span><small>Destination</small><b>{destinationCity || 'Enter city'}</b></div>
          </div>
          <div className="summary-details">
            <div><span>Weight</span><b>{weightKg ? `${weightKg} kg` : '—'}</b></div>
            <div><span>Service</span><b className="capitalize">{serviceType}</b></div>
          </div>
          <div className="estimate">
            <span>Estimated charge</span>
            <strong>₹{estimate}</strong>
          </div>
          <button className="primary-button" type="submit" form="booking-form" disabled={submitting || hubs.length === 0}>
            {submitting ? 'Booking…' : 'Confirm booking'}<span aria-hidden="true">→</span>
          </button>
        </aside>
      </div>
    </div>
  );
}
