import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function BookParcelPage() {
  const { token } = useAuth();
  const [hubs, setHubs] = useState([]);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState(1);
  const [serviceType, setServiceType] = useState('standard');
  const [trackingId, setTrackingId] = useState('');
  const [error, setError] = useState('');
  const estimate = Math.round((50 + 20 * (Number(weightKg) || 0)) * (serviceType === 'express' ? 1.5 : 1));

  useEffect(() => {
    fetch(`${API_URL}/api/v1/hubs`).then(r => r.json()).then(data => setHubs(data.hubs || [])).catch(() => setError('Unable to load hubs.'));
  }, []);

  const submit = async event => {
    event.preventDefault();
    setError('');
    setTrackingId('');
    try {
      const response = await fetch(`${API_URL}/api/v1/parcels`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ originHubId, destinationCity, weightKg: Number(weightKg), serviceType })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to book parcel');
      setTrackingId(data.parcel.trackingId);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <main className="page-shell">
      <section className="page-heading">
        <div>
          <span className="eyebrow">New shipment</span>
          <h1>Book a parcel</h1>
        </div>
        <span className="step-indicator">01 / 01</span>
      </section>
      <section className="booking-grid">
        <form className="booking-form" onSubmit={submit}>
          <label>Origin hub
            <select value={originHubId} onChange={e => setOriginHubId(e.target.value)} required>
              <option value="">Select a hub</option>
              {hubs.map(hub => <option key={hub._id} value={hub._id} disabled={!hub.isOperational}>
                {hub.name} — {hub.city}{!hub.isOperational ? ' (closed)' : ''}
              </option>)}
            </select>
          </label>
          <label>Destination city
            <input value={destinationCity} onChange={e => setDestinationCity(e.target.value)} placeholder="e.g. Vadodara" required />
          </label>
          <div className="form-columns">
            <label>Weight (kg)
              <input type="number" min="0.1" max="30" step="0.1" value={weightKg} onChange={e => setWeightKg(e.target.value)} required />
            </label>
            <label>Service type
              <select value={serviceType} onChange={e => setServiceType(e.target.value)}>
                <option value="standard">Standard</option>
                <option value="express">Express</option>
              </select>
            </label>
          </div>
          {error && <p className="notice">{error}</p>}
          {trackingId && <p className="tracking-success">Booked successfully — <strong>{trackingId}</strong></p>}
          <button className="button primary" type="submit">Confirm booking</button>
        </form>
        <aside className="charge-panel">
          <img src="https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=900&q=85" alt="Courier warehouse with packed parcels" />
          <div className="charge-content">
            <span>Estimated charge</span>
            <strong>Estimated charge: ₹{estimate}</strong>
            <p>{serviceType === 'express' ? 'Priority express delivery' : 'Reliable standard delivery'}</p>
          </div>
        </aside>
      </section>
    </main>
  );
}
