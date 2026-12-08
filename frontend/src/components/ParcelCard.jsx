const STATUS_COLORS = {
  booked: 'blue',
  'in-transit': 'orange',
  'out-for-delivery': 'purple',
  delivered: 'green',
  cancelled: 'grey'
};

export default function ParcelCard({ trackingId, destinationCity, weightKg, serviceType, status, charge, onCancel }) {
  return (
    <article className="parcel-card">
      <div className="parcel-card-top">
        <div>
          <span className="tracking-label">Tracking ID</span>
          <h3>{trackingId}</h3>
        </div>
        <span className={`status-pill ${STATUS_COLORS[status]}`}>{status}</span>
      </div>
      <div className="parcel-route">
        <span className="route-dot" />
        <div>
          <span>Destination</span>
          <strong>{destinationCity}</strong>
        </div>
      </div>
      <dl className="parcel-details">
        <div><dt>Weight</dt><dd>{weightKg} kg</dd></div>
        <div><dt>Service</dt><dd>{serviceType}</dd></div>
        <div><dt>Charge</dt><dd>₹{charge}</dd></div>
      </dl>
      {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
      {status === 'booked' && (
        <button className="button cancel-button" onClick={() => onCancel(trackingId)}>Cancel</button>
      )}
    </article>
  );
}

