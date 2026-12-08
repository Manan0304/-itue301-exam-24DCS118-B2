import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { customer, role, logout } = useAuth();
  return (
    <header className="navbar">
      <Link className="brand" to={customer ? '/my-parcels' : '/'}>
        <span className="brand-mark">S</span>
        <span>SwiftParcel</span>
      </Link>
      {customer && (
        <nav className="nav-links">
          <NavLink to="/book">Book parcel</NavLink>
          <NavLink to="/my-parcels">My parcels</NavLink>
          {role === 'agent' && <NavLink to="/agent">Agent panel</NavLink>}
        </nav>
      )}
      {customer ? (
        <div className="nav-user">
          <span>{customer.name}</span>
          <button className="button ghost" onClick={logout}>Logout</button>
        </div>
      ) : <span className="nav-caption">Live courier network</span>}
    </header>
  );
}
