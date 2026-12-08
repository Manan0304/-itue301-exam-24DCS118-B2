import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ParcelCard from '../components/ParcelCard';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await fetch(`${API_URL}/api/v1/parcels/my`, { headers: { Authorization: `Bearer ${token}` } });
        if (response.status === 401) { logout(); navigate('/'); return; }
        const data = await response.json();
        if (!response.ok) throw new Error(data.message);
        setParcels(data.parcels);
      } catch {
        setError('Unable to load your parcels. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [token, logout, navigate]);

  const cancelParcel = async trackingId => {
    const parcel = parcels.find(item => item.trackingId === trackingId);
    try {
      const response = await fetch(`${API_URL}/api/v1/parcels/${parcel._id}/cancel`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      setParcels(current => current.map(item => item._id === parcel._id ? data.parcel : item));
    } catch (err) {
      setError(err.message);
    }
  };

  const filtered = filter === 'All' ? parcels : parcels.filter(parcel => parcel.status === filter);

  return (
    <main className="page-shell">
      <section className="page-heading">
        <div><span className="eyebrow">Shipment activity</span><h1>My parcels</h1></div>
        <label className="filter-label">Status
          <select value={filter} onChange={e => setFilter(e.target.value)}>
            {['All', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'].map(value => <option key={value} value={value}>{value}</option>)}
          </select>
        </label>
      </section>
      {loading && <div className="loading-state"><span className="spinner" /> Loading your parcels…</div>}
      {error && <p className="notice">{error}</p>}
      {!loading && !error && (
        filtered.length ? (
          <section className="parcel-grid">
            {filtered.map(parcel => (
              <ParcelCard key={parcel._id} trackingId={parcel.trackingId} destinationCity={parcel.destinationCity}
                weightKg={parcel.weightKg} serviceType={parcel.serviceType} status={parcel.status}
                charge={parcel.charge} onCancel={cancelParcel} />
            ))}
          </section>
        ) : <div className="empty-state"><h2>No parcels found</h2><p>Try a different status or book a new shipment.</p></div>
      )}
    </main>
  );
}
