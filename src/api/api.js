/**
 * api.js
 * Objective: Central API layer that connects the React frontend to the Flask
 * backend hosted on EC2. All HTTP requests to the REST API are defined here,
 * keeping network logic out of the UI components.
 *
 * Operations used:
 *  - fetch()        : Native browser API for making HTTP requests.
 *  - JSON.stringify : Serializes JavaScript objects into JSON request bodies.
 *  - res.json()     : Parses the JSON response body returned by the server.
 *  - async/await    : Handles asynchronous operations in a readable, sequential style.
 *  - import.meta.env: Reads the VITE_API_URL environment variable at build time.
 *
 * © Christina Ortiz. All rights reserved.
 */

// Empty string = relative URLs so Vite proxy handles dev and Flask same-origin handles prod.
// Set VITE_API_URL in .env only if the API is on a completely different domain.
const BASE_URL = import.meta.env.VITE_API_URL || '';

/**
 * request() — shared fetch helper.
 * Objective: Avoid repeating headers and error-checking logic in every API call.
 * Automatically attaches Content-Type: application/json and throws an Error
 * if the server returns a non-OK HTTP status code.
 */
async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

/**
 * driversApi — CRUD operations for the Driver resource.
 * Objective: Manage driver records (name, license_type) in the database.
 *
 *  list()        → GET  /driver/       : Retrieve all drivers.
 *  create(data)  → POST /driver/       : Insert a new driver record.
 *  update(id)    → PUT  /driver/<id>   : Modify an existing driver by primary key.
 *  remove(id)    → DELETE /driver/<id> : Delete a driver by primary key.
 */
export const driversApi = {
  list: () => request('/driver/'),
  create: (data) => request('/driver/', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request(`/driver/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  remove: (id) => request(`/driver/${id}`, { method: 'DELETE' }),
};

/**
 * vehiclesApi — CRUD operations for the Vehicle resource.
 * Objective: Manage vehicle records (license_plate, model, driver_id) in the database.
 * Each vehicle is linked to exactly one driver via the driver_id foreign key (1-to-1).
 *
 *  list()        → GET  /vehicle/       : Retrieve all vehicles.
 *  create(data)  → POST /vehicle/       : Insert a new vehicle record.
 *  update(id)    → PUT  /vehicle/<id>   : Modify an existing vehicle by primary key.
 *  remove(id)    → DELETE /vehicle/<id> : Delete a vehicle by primary key.
 */
export const vehiclesApi = {
  list: () => request('/vehicle/'),
  create: (data) => request('/vehicle/', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request(`/vehicle/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  remove: (id) => request(`/vehicle/${id}`, { method: 'DELETE' }),
};

/**
 * routesApi — CRUD operations for the Route resource.
 * Objective: Manage delivery route records (service_zone, date, driver_id).
 * A driver can have many routes (1:N), and each route can have many packages (1:N).
 *
 *  list()           → GET  /routes/       : Retrieve all routes.
 *  get(id)          → client-side filter  : The backend has no GET /routes/:id endpoint,
 *                     so all routes are fetched and the matching record is found by route_id.
 *  create(data)     → POST /routes/       : Insert a new route record.
 *  update(id)       → PUT  /routes/<id>   : Modify an existing route by primary key.
 *  remove(id)       → DELETE /routes/<id> : Delete a route by primary key.
 *  packages(id)     → client-side filter  : The backend has no /routes/:id/packages endpoint,
 *                     so all packages are fetched and filtered by matching route_id (FK).
 */
export const routesApi = {
  list: () => request('/routes/'),

  // Fetches all routes, then finds the one whose route_id matches the requested id.
  get: async (id) => {
    const all = await request('/routes/');
    const found = all.find((r) => String(r.route_id) === String(id));
    if (!found) throw new Error('Route not found');
    return found;
  },

  create: (data) => request('/routes/', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request(`/routes/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  remove: (id) => request(`/routes/${id}`, { method: 'DELETE' }),

  // Fetches all packages, then filters to only those belonging to the given route (1:N read).
  packages: async (id) => {
    const all = await request('/packages/');
    return all.filter((p) => String(p.route_id) === String(id));
  },
};

/**
 * packagesApi — CRUD operations for the Package resource.
 * Objective: Manage package records (description, weight, route_id) in the database.
 * Each package belongs to one route via the route_id foreign key (many side of 1:N).
 *
 *  list()        → GET  /packages/       : Retrieve all packages.
 *  create(data)  → POST /packages/       : Insert a new package record.
 *  update(id)    → PUT  /packages/<id>   : Modify an existing package by primary key.
 *  remove(id)    → DELETE /packages/<id> : Delete a package by primary key.
 */
export const packagesApi = {
  list: () => request('/packages/'),
  create: (data) => request('/packages/', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request(`/packages/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  remove: (id) => request(`/packages/${id}`, { method: 'DELETE' }),
};
