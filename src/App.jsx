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
      <Navbar />
      <Routes>
        <Route path="/" element={<Navigate to="/drivers" replace />} />
        <Route path="/drivers" element={<Drivers />} />
        <Route path="/vehicles" element={<Vehicles />} />
        <Route path="/routes" element={<DeliveryRoutes />} />
        <Route path="/routes/:id" element={<RouteDetails />} />
        <Route path="/packages" element={<Packages />} />
      </Routes>
    </BrowserRouter>
  );
}
