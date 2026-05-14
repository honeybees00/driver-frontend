import { useState, useEffect } from 'react';
import { driversApi } from '../api/api';
import './Page.css';

const LICENSE_TYPES = ['CDL-A', 'CDL-B', 'CDL-C', 'Class C', 'Motorcycle'];

const emptyForm = { name: '', license_type: '' };

function validate(form) {
  const errors = {};
  if (!form.name.trim()) errors.name = 'Name is required.';
  if (!form.license_type) errors.license_type = 'License type is required.';
  return errors;
}

export default function Drivers() {
  const [drivers, setDrivers] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [editingId, setEditingId] = useState(null);
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => { fetchDrivers(); }, []);

  async function fetchDrivers() {
    try {
      const data = await driversApi.list();
      setDrivers(data);
    } catch {
      setApiError('Failed to load drivers.');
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
    try {
      if (editingId !== null) {
        await driversApi.update(editingId, form);
      } else {
        await driversApi.create(form);
      }
      setForm(emptyForm);
      setErrors({});
      setEditingId(null);
      await fetchDrivers();
    } catch {
      setApiError('Failed to save driver.');
    } finally {
      setLoading(false);
    }
  }

  function startEdit(driver) {
    setEditingId(driver.driver_id);
    setForm({ name: driver.name, license_type: driver.license_type });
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
    if (!window.confirm('Delete this driver?')) return;
    setApiError('');
    try {
      await driversApi.remove(id);
      await fetchDrivers();
    } catch {
      setApiError('Failed to delete driver.');
    }
  }

  return (
    <div className="page">
      <h1>Driver Management</h1>

      <section className="card">
        <h2>{editingId !== null ? 'Edit Driver' : 'Add New Driver'}</h2>
        {apiError && <p className="error">{apiError}</p>}
        <form onSubmit={handleSubmit} className="form" noValidate>
          <div className="form-row">
            <label>
              Name <span className="required">*</span>
              <input
                type="text"
                name="name"
                placeholder="Full name"
                value={form.name}
                onChange={handleChange}
              />
              {errors.name && <span className="field-error">{errors.name}</span>}
            </label>
            <label>
              License Type <span className="required">*</span>
              <select name="license_type" value={form.license_type} onChange={handleChange}>
                <option value="">— Select type —</option>
                {LICENSE_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
              {errors.license_type && <span className="field-error">{errors.license_type}</span>}
            </label>
          </div>
          <div className="form-actions">
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Saving…' : editingId !== null ? 'Update Driver' : 'Add Driver'}
            </button>
            {editingId !== null && (
              <button type="button" className="btn-secondary" onClick={cancelEdit}>Cancel</button>
            )}
          </div>
        </form>
      </section>

      <section className="card">
        <h2>All Drivers</h2>
        {drivers.length === 0 ? (
          <p className="empty">No drivers found. Add one above.</p>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>License Type</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {drivers.map((d) => (
                <tr key={d.driver_id} className={editingId === d.driver_id ? 'editing' : ''}>
                  <td>{d.driver_id}</td>
                  <td>{d.name}</td>
                  <td><span className="badge">{d.license_type}</span></td>
                  <td className="actions">
                    <button className="btn-edit" onClick={() => startEdit(d)}>Edit</button>
                    <button className="btn-delete" onClick={() => handleDelete(d.driver_id)}>Delete</button>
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
