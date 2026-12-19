import { useState } from 'react';
import { ROUND_NAMES } from '../constants.js';
import RoundRow from './RoundRow.jsx';

const byDateAndTime = (a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time);

export default function RoundList({ rounds, onAdd, onUpdate, onDelete }) {
  const [name, setName] = useState(ROUND_NAMES[0]);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');

  const sortedRounds = [...rounds].sort(byDateAndTime);

  async function handleSubmit(event) {
    event.preventDefault();
    const saved = await onAdd({ name, date, time });
    if (saved) {
      setDate('');
      setTime('');
    }
  }

  return (
    <div className="rounds">
      <h4>Rounds</h4>
      {sortedRounds.length === 0 && <p className="muted">No rounds yet.</p>}
      <ul>
        {sortedRounds.map((round) => (
          <RoundRow
            key={round._id}
            round={round}
            onUpdate={(changes) => onUpdate(round._id, changes)}
            onDelete={() => onDelete(round._id)}
          />
        ))}
      </ul>
      <form className="round-form" onSubmit={handleSubmit}>
        <select aria-label="Round" value={name} onChange={(event) => setName(event.target.value)}>
          {ROUND_NAMES.map((option) => <option key={option}>{option}</option>)}
        </select>
        <input aria-label="Round date" type="date" required value={date} onChange={(event) => setDate(event.target.value)} />
        <input aria-label="Round time (optional)" type="time" value={time} onChange={(event) => setTime(event.target.value)} />
        <button type="submit">Add round</button>
      </form>
    </div>
  );
}
