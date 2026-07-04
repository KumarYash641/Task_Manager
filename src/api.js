const BASE_URL = 'http://localhost:4000/api';

async function handleResponse(res) {
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed with status ${res.status}`);
  }
  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  getTasks: (filters = {}) => {
    const params = new URLSearchParams(filters).toString();
    return fetch(`${BASE_URL}/tasks${params ? `?${params}` : ''}`).then(handleResponse);
  },
  createTask: (task) =>
    fetch(`${BASE_URL}/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(task),
    }).then(handleResponse),
  updateTask: (id, updates) =>
    fetch(`${BASE_URL}/tasks/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    }).then(handleResponse),
  deleteTask: (id) =>
    fetch(`${BASE_URL}/tasks/${id}`, { method: 'DELETE' }).then(handleResponse),
};
