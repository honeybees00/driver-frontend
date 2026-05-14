import { NavLink } from 'react-router-dom';
import './Navbar.css';

export default function Navbar() {
  return (
    <nav className="navbar">
      <span className="navbar-brand">Fleet Manager</span>
      <div className="navbar-links">
        <NavLink to="/drivers" className={({ isActive }) => isActive ? 'active' : ''}>
          Drivers
        </NavLink>
        <NavLink to="/vehicles" className={({ isActive }) => isActive ? 'active' : ''}>
          Vehicles
        </NavLink>
        <NavLink to="/routes" className={({ isActive }) => isActive ? 'active' : ''}>
          Routes
        </NavLink>
        <NavLink to="/packages" className={({ isActive }) => isActive ? 'active' : ''}>
          Packages
        </NavLink>
      </div>
    </nav>
  );
}
