// Every call to the server goes through request(), so errors are handled in one place.
async function request(path, options = {}) {
  const response = await fetch(`/api/companies${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (response.status === 204) return null;

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.error ?? 'Could not reach the server. Is it running?');
  }
  return data;
}

function send(method, path, body) {
  return request(path, { method, body: JSON.stringify(body) });
}

export function listCompanies({ q, status }) {
  const params = new URLSearchParams();
  if (q) params.set('q', q);
  if (status) params.set('status', status);
  return request(`?${params}`);
}

export const listUpcomingRounds = () => request('/rounds/upcoming');

export const createCompany = (company) => send('POST', '', company);
export const updateCompany = (id, company) => send('PUT', `/${id}`, company);
export const deleteCompany = (id) => request(`/${id}`, { method: 'DELETE' });

export const addRound = (id, round) => send('POST', `/${id}/rounds`, round);
export const updateRoundResult = (id, roundId, result) =>
  send('PATCH', `/${id}/rounds/${roundId}`, { result });
export const deleteRound = (id, roundId) =>
  request(`/${id}/rounds/${roundId}`, { method: 'DELETE' });
