import { useState } from 'react';
import { ROUND_NAMES, ROUND_RESULTS } from '../constants.js';
import { formatDateTime } from '../formatDate.js';

export default function RoundRow({ round, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');

  function startEditing() {
    setName(round.name);
    setDate(round.date.slice(0, 10));
    setTime(round.time);
    setEditing(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const saved = await onUpdate({ name, date, time });
    if (saved) setEditing(false);
  }

  if (editing) {
    return (
      <li>
        <form className="round-edit" onSubmit={handleSubmit}>
          <select aria-label="New round type" value={name} onChange={(event) => setName(event.target.value)}>
            {ROUND_NAMES.map((option) => <option key={option}>{option}</option>)}
          </select>
          <input aria-label="New date" type="date" required value={date} onChange={(event) => setDate(event.target.value)} />
          <input aria-label="New time" type="time" value={time} onChange={(event) => setTime(event.target.value)} />
          <button type="submit" className="link">Save</button>
          <button type="button" className="link" onClick={() => setEditing(false)}>Cancel</button>
        </form>
      </li>
    );
  }

  return (
    <li className="round-row">
      <span className="round-name">{round.name}</span>
      <span className="muted">{formatDateTime(round)}</span>
      <select
        aria-label={`Result of ${round.name}`}
        value={round.result}
        onChange={(event) => onUpdate({ result: event.target.value })}
      >
        {ROUND_RESULTS.map((result) => <option key={result}>{result}</option>)}
      </select>
      <button type="button" className="link" onClick={startEditing}>Edit</button>
      <button type="button" className="link danger" onClick={onDelete}>Remove</button>
    </li>
  );
}
