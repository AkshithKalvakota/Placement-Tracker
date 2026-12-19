import { STATUSES } from '../constants.js';

// Shows one line, such as "3 companies: 2 Applied, 1 Interview".
export default function StatusSummary({ companies }) {
  if (companies.length === 0) return null;

  // Keep each status together with its count, so the name is never guessed.
  const parts = STATUSES
    .map((status) => ({
      status,
      count: companies.filter((company) => company.status === status).length,
    }))
    .filter((item) => item.count > 0)
    .map((item) => `${item.count} ${item.status}`);

  const label = companies.length === 1 ? 'company' : 'companies';
  return <p className="muted summary">{companies.length} {label}: {parts.join(', ')}</p>;
}
