import { useCallback, useEffect, useState } from 'react';
import * as api from './api/companies.js';
import { STATUSES } from './constants.js';
import CompanyCard from './components/CompanyCard.jsx';
import CompanyForm from './components/CompanyForm.jsx';
import StatusSummary from './components/StatusSummary.jsx';
import UpcomingRounds from './components/UpcomingRounds.jsx';

export default function App() {
  const [companies, setCompanies] = useState([]);
  const [upcoming, setUpcoming] = useState([]);
  const [filters, setFilters] = useState({ q: '', status: '' });
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null); // the company being edited, or null when adding
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    try {
      const [companyList, upcomingList] = await Promise.all([
        api.listCompanies(filters),
        api.listUpcomingRounds(),
      ]);
      setCompanies(companyList);
      setUpcoming(upcomingList);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  // Reload when a filter changes. The short wait avoids one request per letter typed.
  useEffect(() => {
    const timer = setTimeout(loadData, 250);
    return () => clearTimeout(timer);
  }, [loadData]);

  // Run one change on the server, then reload. Returns true if it worked.
  async function runAction(action) {
    try {
      await action();
      await loadData();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  }

  function openForm(company) {
    setEditing(company);
    setFormOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleSave(values) {
    if (editing) await api.updateCompany(editing._id, values);
    else await api.createCompany(values);
    setFormOpen(false);
    await loadData();
  }

  function handleDelete(company) {
    if (!window.confirm(`Delete ${company.name} and all its rounds?`)) return;
    runAction(() => api.deleteCompany(company._id));
  }

  const isFiltered = filters.q !== '' || filters.status !== '';

  return (
    <div className="page">
      <header className="top">
        <div>
          <h1>Placement Tracker</h1>
          <p className="muted">Every company, every round, in one place.</p>
        </div>
        <button type="button" className="primary" onClick={() => openForm(null)}>+ Add company</button>
      </header>

      {error && <p className="banner" role="alert">{error}</p>}

      {formOpen && (
        <CompanyForm
          key={editing?._id ?? 'new'}
          company={editing}
          onSave={handleSave}
          onCancel={() => setFormOpen(false)}
        />
      )}

      <div className="layout">
        <main>
          <div className="filters">
            <input
              type="search"
              aria-label="Search by company name"
              placeholder="Search by company name"
              value={filters.q}
              onChange={(event) => setFilters({ ...filters, q: event.target.value })}
            />
            <select
              aria-label="Filter by status"
              value={filters.status}
              onChange={(event) => setFilters({ ...filters, status: event.target.value })}
            >
              <option value="">All statuses</option>
              {STATUSES.map((status) => <option key={status}>{status}</option>)}
            </select>
          </div>

          <StatusSummary companies={companies} />
          {loading && <p className="muted">Loading…</p>}
          {!loading && !error && companies.length === 0 && (
            <p className="muted">
              {isFiltered ? 'No companies match your search.' : 'No companies yet. Add your first one.'}
            </p>
          )}

          {companies.map((company) => (
            <CompanyCard
              key={company._id}
              company={company}
              onEdit={() => openForm(company)}
              onDelete={() => handleDelete(company)}
              onAddRound={(round) => runAction(() => api.addRound(company._id, round))}
              onResultChange={(roundId, result) =>
                runAction(() => api.updateRoundResult(company._id, roundId, result))}
              onDeleteRound={(roundId) => runAction(() => api.deleteRound(company._id, roundId))}
            />
          ))}
        </main>

        <UpcomingRounds rounds={upcoming} />
      </div>
    </div>
  );
}
