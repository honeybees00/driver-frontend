/**
 * Navbar.jsx
 * Objective: Persistent top navigation bar that lets users switch between the
 * four main pages of the application without a full page reload.
 *
 * Operations used:
 *  - NavLink : A React Router component like <a>, but it automatically applies
 *              an "active" CSS class when the current URL matches the link's path.
 *              This visually highlights which page the user is currently on.
 *
 * © Christina Ortiz. All rights reserved.
 */

import { NavLink } from 'react-router-dom';
import './Navbar.css';

export default function Navbar() {
  return (
    <nav className="navbar">
      <span className="navbar-brand">Fleet Manager</span>

      <div className="navbar-links">
        {/* Each NavLink receives className as a function so we can apply
            the "active" style only when the route is currently selected. */}
        <NavLink to="/drivers"  className={({ isActive }) => isActive ? 'active' : ''}>Drivers</NavLink>
        <NavLink to="/vehicles" className={({ isActive }) => isActive ? 'active' : ''}>Vehicles</NavLink>
        <NavLink to="/routes"   className={({ isActive }) => isActive ? 'active' : ''}>Routes</NavLink>
        <NavLink to="/packages" className={({ isActive }) => isActive ? 'active' : ''}>Packages</NavLink>
      </div>
    </nav>
  );
}
