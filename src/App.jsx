/**
 * App.jsx
 * Objective: Root component of the application. Sets up client-side routing
 * so each page is rendered at its own URL without a full browser reload.
 *
 * Operations used:
 *  - BrowserRouter : Wraps the app and enables HTML5 history-based navigation.
 *  - Routes        : Declares the set of URL paths the app recognizes.
 *  - Route         : Maps a specific URL path to a page component.
 *  - Navigate      : Automatically redirects "/" to "/drivers" on first load.
 *
 * Route map:
 *  /            → redirect to /drivers
 *  /drivers     → Driver Management page
 *  /vehicles    → Vehicle Management page
 *  /routes      → Delivery Routes page
 *  /routes/:id  → Route Details page (shows packages for a specific route)
 *  /packages    → Package Management page
 *
 * © Christina Ortiz. All rights reserved.
 */

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Drivers from './pages/Drivers';
import Vehicles from './pages/Vehicles';
import DeliveryRoutes from './pages/DeliveryRoutes';
import Packages from './pages/Packages';
import RouteDetails from './pages/RouteDetails';
import './App.css';

export default function App() {
  return (
    <BrowserRouter>
      {/* Navbar is rendered on every page */}
      <Navbar />
      <Routes>
        {/* Default redirect: visiting "/" sends the user to the Drivers page */}
        <Route path="/" element={<Navigate to="/drivers" replace />} />
        <Route path="/drivers"      element={<Drivers />} />
        <Route path="/vehicles"     element={<Vehicles />} />
        <Route path="/routes"       element={<DeliveryRoutes />} />
        {/* :id is a dynamic URL segment — the route's primary key */}
        <Route path="/routes/:id"   element={<RouteDetails />} />
        <Route path="/packages"     element={<Packages />} />
      </Routes>
    </BrowserRouter>
  );
}
