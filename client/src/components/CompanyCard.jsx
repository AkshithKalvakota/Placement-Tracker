import RoundList from './RoundList.jsx';
import { formatDate } from '../formatDate.js';

export default function CompanyCard({ company, onEdit, onDelete, onAddRound, onResultChange, onDeleteRound }) {
  const details = [
    company.packageLpa != null && `${company.packageLpa} LPA`,
    company.location,
    company.appliedOn && `Applied ${formatDate(company.appliedOn)}`,
  ].filter(Boolean);

  return (
    <article className="panel card">
      <header>
        <div>
          <h3>{company.name}</h3>
          <p>{company.role}</p>
        </div>
        <span className={`badge ${company.status.toLowerCase()}`}>{company.status}</span>
      </header>
      {details.length > 0 && <p className="muted">{details.join(' · ')}</p>}
      {company.notes && <p className="notes">{company.notes}</p>}

      <RoundList
        rounds={company.rounds}
        onAdd={onAddRound}
        onResultChange={onResultChange}
        onDelete={onDeleteRound}
      />

      <div className="actions">
        <button type="button" onClick={onEdit}>Edit</button>
        <button type="button" className="danger" onClick={onDelete}>Delete</button>
      </div>
    </article>
  );
}
