import { useState } from 'react';
import { ROUND_NAMES, ROUND_RESULTS } from '../constants.js';
import { formatDate } from '../formatDate.js';

export default function RoundList({ rounds, onAdd, onResultChange, onDelete }) {
  const [name, setName] = useState(ROUND_NAMES[0]);
  const [date, setDate] = useState('');

  const sortedRounds = [...rounds].sort((a, b) => a.date.localeCompare(b.date));

  async function handleSubmit(event) {
    event.preventDefault();
    const saved = await onAdd({ name, date });
    if (saved) setDate('');
  }

  return (
    <div className="rounds">
      <h4>Rounds</h4>
      {sortedRounds.length === 0 && <p className="muted">No rounds yet.</p>}
      <ul>
        {sortedRounds.map((round) => (
          <li key={round._id}>
            <span className="round-name">{round.name}</span>
            <span className="muted">{formatDate(round.date)}</span>
            <select
              aria-label={`Result of ${round.name}`}
              value={round.result}
              onChange={(event) => onResultChange(round._id, event.target.value)}
            >
              {ROUND_RESULTS.map((result) => <option key={result}>{result}</option>)}
            </select>
            <button type="button" className="link danger" onClick={() => onDelete(round._id)}>Remove</button>
          </li>
        ))}
      </ul>
      <form className="round-form" onSubmit={handleSubmit}>
        <select aria-label="Round" value={name} onChange={(event) => setName(event.target.value)}>
          {ROUND_NAMES.map((option) => <option key={option}>{option}</option>)}
        </select>
        <input aria-label="Round date" type="date" required value={date} onChange={(event) => setDate(event.target.value)} />
        <button type="submit">Add round</button>
      </form>
    </div>
  );
}
