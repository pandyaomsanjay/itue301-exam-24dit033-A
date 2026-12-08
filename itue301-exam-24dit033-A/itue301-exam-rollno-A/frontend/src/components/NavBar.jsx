import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function NavBar() {
  const { token, role, customer, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <NavLink className="brand" to={token ? '/my-parcels' : '/'}>
        <span className="brand-mark" aria-hidden="true">S</span>
        <span>SwiftParcel</span>
      </NavLink>
      {!token ? (
        <div className="nav-links login-nav">
          <NavLink to="/" end className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Login</NavLink>
        </div>
      ) : (
        <div className="nav-links">
          <NavLink to="/book" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            <span className="nav-icon" aria-hidden="true">+</span>
            Book Parcel
          </NavLink>
          <NavLink to="/my-parcels" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            <span className="nav-icon" aria-hidden="true">▦</span>
            My Parcels
          </NavLink>
          {role === 'agent' && (
            <NavLink to="/agent" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              <span className="nav-icon" aria-hidden="true">⚙</span>
              Agent Panel
            </NavLink>
          )}
        </div>
      )}
      {token && (
        <div className="nav-user">
          <div className="avatar" aria-hidden="true">{customer?.name?.charAt(0)?.toUpperCase() || 'U'}</div>
          <div className="nav-user-text">
            <span>{customer?.name}</span>
            <small>{role}</small>
          </div>
          <button className="icon-button" onClick={handleLogout} title="Logout" aria-label="Logout">↗</button>
        </div>
      )}
    </nav>
  );
}
