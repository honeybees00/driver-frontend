import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { routesApi } from '../api/api';
import './Page.css';

const emptyForm = { service_zone: '', date: '' };

function validate(form) {
  const errors = {};
  if (!form.service_zone.trim()) errors.service_zone = 'Service zone is required.';
  if (!form.date) errors.date = 'Date is required.';
  return errors;
}

export default function DeliveryRoutes() {
  const [routes, setRoutes] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [editingId, setEditingId] = useState(null);
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => { fetchRoutes(); }, []);

  async function fetchRoutes() {
    try {
      const data = await routesApi.list();
      setRoutes(data);
    } catch {
      setApiError('Failed to load routes.');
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
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setLoading(true);
    setApiError('');
    try {
      if (editingId !== null) {
        await routesApi.update(editingId, form);
      } else {
        await routesApi.create(form);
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
    setEditingId(route.id);
    setForm({ service_zone: route.service_zone, date: route.date });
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
              <input
                type="text"
                name="service_zone"
                placeholder="e.g. North District"
                value={form.service_zone}
                onChange={handleChange}
              />
              {errors.service_zone && <span className="field-error">{errors.service_zone}</span>}
            </label>
            <label>
              Date <span className="required">*</span>
              <input
                type="date"
                name="date"
                value={form.date}
                onChange={handleChange}
              />
              {errors.date && <span className="field-error">{errors.date}</span>}
            </label>
          </div>
          <div className="form-actions">
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Saving…' : editingId !== null ? 'Update Route' : 'Add Route'}
            </button>
            {editingId !== null && (
              <button type="button" className="btn-secondary" onClick={cancelEdit}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="card">
        <h2>All Routes</h2>
        {routes.length === 0 ? (
          <p className="empty">No routes found. Add one above.</p>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Service Zone</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {routes.map((r) => (
                <tr key={r.id} className={editingId === r.id ? 'editing' : ''}>
                  <td>{r.id}</td>
                  <td>{r.service_zone}</td>
                  <td>{r.date}</td>
                  <td className="actions">
                    <Link to={`/routes/${r.id}`} className="btn-view">View</Link>
                    <button className="btn-edit" onClick={() => startEdit(r)}>Edit</button>
                    <button className="btn-delete" onClick={() => handleDelete(r.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
