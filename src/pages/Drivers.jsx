/**
 * Drivers.jsx
 * Objective: Driver Management page. Provides a form to create and edit driver
 * records, and a table that lists all existing drivers retrieved from the API.
 * Implements full CRUD: Create, Read, Update, Delete.
 *
 * Operations used:
 *  - useState      : Manages local component state (form values, error messages,
 *                    which row is being edited, loading indicator).
 *  - useEffect     : Fetches the list of drivers from the API once when the
 *                    component first mounts (empty dependency array = run once).
 *  - driversApi    : API module methods:
 *                      .list()        → GET  — reads all drivers (Read)
 *                      .create(data)  → POST — adds a new driver (Create)
 *                      .update(id)    → PUT  — edits an existing driver (Update)
 *                      .remove(id)    → DELETE — removes a driver (Delete)
 *  - validate()    : Client-side validation function. Prevents submitting a form
 *                    with empty required fields (name, license_type) — ensures the
 *                    primary key fields are never null before hitting the API.
 *  - async/await   : Keeps API calls non-blocking while showing a loading state.
 *  - window.confirm: Native browser dialog to confirm destructive delete actions.
 *
 * © Christina Ortiz. All rights reserved.
 */

import { useState, useEffect } from 'react';
import { driversApi } from '../api/api';
import './Page.css';

// Available CDL license classifications matching the backend schema.
const LICENSE_TYPES = ['CDL-A', 'CDL-B', 'CDL-C', 'Class C', 'Motorcycle'];

// Default blank form state — reset to this after a successful submit or cancel.
const emptyForm = { name: '', license_type: '' };

/**
 * validate() — checks form fields before sending data to the API.
 * Objective: Prevent null or empty values from reaching the database,
 * enforcing NOT NULL constraints defined in the Driver schema.
 * Returns an object of field-level error messages (empty object = valid).
 */
function validate(form) {
  const errors = {};
  if (!form.name.trim())     errors.name         = 'Name is required.';
  if (!form.license_type)    errors.license_type  = 'License type is required.';
  return errors;
}

export default function Drivers() {
  // drivers     : array of driver records fetched from the API (Read)
  // form        : controlled input values for the Add/Edit form
  // errors      : field-level validation messages shown below each input
  // editingId   : primary key of the driver currently being edited (null = adding new)
  // apiError    : error message shown when an API call fails
  // loading     : disables the submit button while an API request is in flight
  const [drivers,   setDrivers]   = useState([]);
  const [form,      setForm]      = useState(emptyForm);
  const [errors,    setErrors]    = useState({});
  const [editingId, setEditingId] = useState(null);
  const [apiError,  setApiError]  = useState('');
  const [loading,   setLoading]   = useState(false);

  // Fetch all drivers from the API when the page first loads (Read operation).
  useEffect(() => { fetchDrivers(); }, []);

  /** fetchDrivers — GET /driver/ — populates the table with current records. */
  async function fetchDrivers() {
    try {
      const data = await driversApi.list();
      setDrivers(data);
    } catch {
      setApiError('Failed to load drivers.');
    }
  }

  /**
   * handleChange — updates the form state as the user types.
   * Also clears the validation error for the field being edited
   * so the error message disappears as soon as the user corrects it.
   */
  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  }

  /**
   * handleSubmit — Create or Update operation.
   * Objective: Validate the form, then either POST a new driver (Create)
   * or PUT an update to an existing one (Update), then refresh the table.
   */
  async function handleSubmit(e) {
    e.preventDefault();
    const validationErrors = validate(form);
    // Stop submission if any required field is empty.
    if (Object.keys(validationErrors).length > 0) { setErrors(validationErrors); return; }
    setLoading(true);
    setApiError('');
    try {
      if (editingId !== null) {
        // Update operation: PUT /driver/<id> with the edited field values.
        await driversApi.update(editingId, form);
      } else {
        // Create operation: POST /driver/ with the new driver data.
        await driversApi.create(form);
      }
      // Reset form and refresh the table after a successful save.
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

  /**
   * startEdit — populates the form with an existing driver's data.
   * Objective: Switch the form into "edit mode" for a chosen row,
   * using the driver's primary key (driver_id) to track which record to PUT.
   */
  function startEdit(driver) {
    setEditingId(driver.driver_id);
    setForm({ name: driver.name, license_type: driver.license_type });
    setErrors({});
    setApiError('');
  }

  /** cancelEdit — exits edit mode and resets the form to blank. */
  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
    setErrors({});
    setApiError('');
  }

  /**
   * handleDelete — Delete operation.
   * Objective: Remove a driver record by primary key after user confirmation.
   * Sends DELETE /driver/<id> then refreshes the table.
   */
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

      {/* ── Create / Update form ── */}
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
              {/* Field-level error shown when validation fails */}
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

      {/* ── Read: table of all drivers ── */}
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
              {/* Each row uses driver_id (PK) as the React key and for edit/delete targets */}
              {drivers.map((d) => (
                <tr key={d.driver_id} className={editingId === d.driver_id ? 'editing' : ''}>
                  <td>{d.driver_id}</td>
                  <td>{d.name}</td>
                  <td><span className="badge">{d.license_type}</span></td>
                  <td className="actions">
                    <button className="btn-edit"   onClick={() => startEdit(d)}>Edit</button>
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
