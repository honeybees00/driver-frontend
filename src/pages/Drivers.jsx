import { useState, useEffect } from 'react';
import { driversApi } from '../api/api';
import './Page.css';

const LICENSE_TYPES = ['Class A', 'Class B', 'Class C', 'CDL', 'Motorcycle'];

const emptyForm = { name: '', license_type: '' };

export default function Drivers() {
  const [drivers, setDrivers] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => { fetchDrivers(); }, []);

  async function fetchDrivers() {
    try {
      const data = await driversApi.list();
      setDrivers(data);
    } catch {
      setError('Failed to load drivers.');
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.license_type) return;
    setLoading(true);
    setError('');
    try {
      if (editingId !== null) {
        await driversApi.update(editingId, form);
      } else {
        await driversApi.create(form);
      }
      setForm(emptyForm);
      setEditingId(null);
      await fetchDrivers();
    } catch {
      setError('Failed to save driver.');
    } finally {
      setLoading(false);
    }
  }

  function startEdit(driver) {
    setEditingId(driver.id);
    setForm({ name: driver.name, license_type: driver.license_type });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
    setError('');
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this driver?')) return;
    setError('');
    try {
      await driversApi.remove(id);
      await fetchDrivers();
    } catch {
      setError('Failed to delete driver.');
    }
  }

  return (
    <div className="page">
      <h1>Driver Management</h1>

      <section className="card">
        <h2>{editingId !== null ? 'Edit Driver' : 'Add New Driver'}</h2>
        {error && <p className="error">{error}</p>}
        <form onSubmit={handleSubmit} className="form">
          <div className="form-row">
            <label>
              Name
              <input
                type="text"
                placeholder="Full name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </label>
            <label>
              License Type
              <select
                value={form.license_type}
                onChange={(e) => setForm({ ...form, license_type: e.target.value })}
                required
              >
                <option value="">Select type</option>
                {LICENSE_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="form-actions">
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Saving…' : editingId !== null ? 'Update Driver' : 'Add Driver'}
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
                <tr key={d.id} className={editingId === d.id ? 'editing' : ''}>
                  <td>{d.id}</td>
                  <td>{d.name}</td>
                  <td><span className="badge">{d.license_type}</span></td>
                  <td className="actions">
                    <button className="btn-edit" onClick={() => startEdit(d)}>Edit</button>
                    <button className="btn-delete" onClick={() => handleDelete(d.id)}>Delete</button>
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
