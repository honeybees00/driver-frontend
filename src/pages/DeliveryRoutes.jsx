// © Christina Ortiz. All rights reserved.
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { routesApi, driversApi } from '../api/api';
import { getRouteColor } from '../utils/routeColor';
import { getRatingData } from '../utils/ratings';
import { StarDisplay } from '../components/StarRating';
import './Page.css';

const emptyForm = { service_zone: '', date: '', driver_id: '' };

function validate(form) {
  const errors = {};
  if (!form.service_zone.trim()) errors.service_zone = 'Service zone is required.';
  if (!form.date) errors.date = 'Date is required.';
  if (!form.driver_id) errors.driver_id = 'Driver is required (foreign key cannot be null).';
  return errors;
}

export default function DeliveryRoutes() {
  const [routes, setRoutes] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [editingId, setEditingId] = useState(null);
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchRoutes();
    fetchDrivers();
  }, []);

  async function fetchRoutes() {
    try {
      const data = await routesApi.list();
      setRoutes(data);
    } catch {
      setApiError('Failed to load routes.');
    }
  }

  async function fetchDrivers() {
    try {
      const data = await driversApi.list();
      setDrivers(data);
    } catch {
      setApiError('Failed to load drivers for dropdown.');
    }
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const validationErrors = validate(form);
    if (Object.keys(validationErrors).length > 0) { setErrors(validationErrors); return; }
    setLoading(true);
    setApiError('');
    const payload = {
      service_zone: form.service_zone.trim(),
      date: form.date,
      driver_id: Number(form.driver_id),
    };
    try {
      if (editingId !== null) {
        await routesApi.update(editingId, payload);
      } else {
        await routesApi.create(payload);
      }
      setForm(emptyForm);
      setErrors({});
      setEditingId(null);
      await fetchRoutes();
    } catch {
      setApiError('Failed to save route.');
    } finally {
      setLoading(false);
    }
  }

  function startEdit(route) {
    setEditingId(route.route_id);
    setForm({ service_zone: route.service_zone, date: route.date, driver_id: String(route.driver_id) });
    setErrors({});
    setApiError('');
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
    setErrors({});
    setApiError('');
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this route? All associated packages will be affected.')) return;
    setApiError('');
    try {
      await routesApi.remove(id);
      await fetchRoutes();
    } catch {
      setApiError('Failed to delete route.');
    }
  }

  function driverName(id) {
    const d = drivers.find((d) => d.driver_id === id);
    return d ? d.name : `Driver #${id}`;
  }

  return (
    <div className="page">
      <h1>Delivery Routes</h1>

      <section className="card">
        <h2>{editingId !== null ? 'Edit Route' : 'Add New Route'}</h2>
        {apiError && <p className="error">{apiError}</p>}
        <form onSubmit={handleSubmit} className="form" noValidate>
          <div className="form-row">
            <label>
              Service Zone <span className="required">*</span>
              <input type="text" name="service_zone" placeholder="e.g. North District" value={form.service_zone} onChange={handleChange} />
              {errors.service_zone && <span className="field-error">{errors.service_zone}</span>}
            </label>
            <label>
              Date <span className="required">*</span>
              <input type="date" name="date" value={form.date} onChange={handleChange} />
              {errors.date && <span className="field-error">{errors.date}</span>}
            </label>
            <label>
              Driver <span className="required">*</span>
              <select name="driver_id" value={form.driver_id} onChange={handleChange}>
                <option value="">— Select a driver —</option>
                {drivers.map((d) => (
                  <option key={d.driver_id} value={d.driver_id}>#{d.driver_id} — {d.name}</option>
                ))}
              </select>
              {errors.driver_id && <span className="field-error">{errors.driver_id}</span>}
            </label>
          </div>
          <div className="form-actions">
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Saving…' : editingId !== null ? 'Update Route' : 'Add Route'}
            </button>
            {editingId !== null && (
              <button type="button" className="btn-secondary" onClick={cancelEdit}>Cancel</button>
            )}
          </div>
        </form>
      </section>

      <section className="card">
        <h2>All Routes</h2>
        {routes.length === 0 ? (
          <p className="empty">No routes found. Add one above.</p>
        ) : (
          <div className="route-cards-grid">
            {routes.map((r) => {
              const color = getRouteColor(r.route_id);
              const { avg, count } = getRatingData(r.route_id);
              return (
                <div
                  key={r.route_id}
                  className={`card route-card ${editingId === r.route_id ? 'editing' : ''}`}
                  style={{ '--route-border': color.border, '--route-glow': color.glow }}
                >
                  <div className="route-card-header">
                    <span className="route-dot" style={{ background: color.border, '--route-glow': color.glow }} />
                    <span className="route-id-label" style={{ color: color.label }}>Route #{r.route_id}</span>
                  </div>
                  <div className="route-card-zone">{r.service_zone}</div>
                  <div className="route-card-date">{r.date}</div>
                  <div className="route-card-driver">{driverName(r.driver_id)}</div>
                  <StarDisplay rating={avg} count={count} color={color.border} />
                  <div className="route-card-actions">
                    <Link to={`/routes/${r.route_id}`} className="btn-view">View</Link>
                    <button className="btn-edit" onClick={() => startEdit(r)}>Edit</button>
                    <button className="btn-delete" onClick={() => handleDelete(r.route_id)}>Delete</button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
